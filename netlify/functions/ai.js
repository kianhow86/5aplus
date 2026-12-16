// ═══════════════════════════════════════════════════════════════════════════
// /.netlify/functions/ai
// Proxies requests to Anthropic with token-based rate limiting.
//
// Rate limit strategy:
//   - Each device gets a random token (generated client-side, stored in
//     localStorage). The token is sent in the X-Client-Token header.
//   - If no token is provided, one is assigned and returned in the response.
//   - Usage is tracked per token per calendar month in Netlify Blobs.
//   - Limits are per-feature per day + global per month.
//   - VPN-proof: IP is not used for tracking. Token follows the device.
//
// Daily limits per feature (tight: the AI budget is small, so a day covers
// normal use — one or two Table Topics, a few questions to K — and no more):
//   tt-eval    : 3/day   (K's notes: Table Topics, Real-world, Mentor and Evaluation practice)
//   tt-question: 5/day   (TT question generation)
//   ps-eval    : 2/day   (Speech Coach notes)
//   ob-suggest : 8/day   (Outline Builder — Suggest ideas, one section at a time)
//   ob-review  : 2/day   (Outline Builder — K's review of a finished outline)
//   eh-draft   : 2/day   (Eval Helper CRC draft)
//   tmd-script : 2/day   (TMD Script Generator)
//   tg-topics  : 3/day   (AI Topics Generator)
//   wod        : 2/day   (Word of the Day)
//   nb-note    : 2/day   (K's notebook progress note)
//   rw-turn    : 12/day  (Real-world: scene brief, replies, decision — about one session)
//   ask-k      : 10/day  (Ask K chat)
//   default    : 5/day   (any other feature)
//
// Each feature now has its own daily counter, so cheap calls (topics, follow-ups)
// no longer use up the budget of K's notes. A conversation already under way sends
// X-Grace: 1 and may go up to GRACE calls past the limit, so it can finish before
// the limit is announced. The owner (X-Owner-Key = OWNER_KEY) has no limits.
//
// Monthly global limit: 60 AI calls per token.
// ═══════════════════════════════════════════════════════════════════════════

const { getStore, connectLambda } = require("@netlify/blobs");

const DAILY_LIMITS = {
  "tt-eval":     3,
  "tt-question": 5,
  "ps-eval":     2,
  "ob-suggest":  8,
  "ob-review":   2,
  "eh-draft":    2,
  "tmd-script":  2,
  "tg-topics":   3,
  "wod":         2,
  "nb-note":     2,
  "rw-turn":     12,
  "ask-k":       10,
  "default":     5
};
const GRACE = 3;

const MONTHLY_LIMIT = 60;

// ── Guards against runaway cost ──
// Largest reply any feature may ask for (Chinese replies get 2.2x room in the app).
const MAX_OUT_TOKENS = 4600;
// Largest prompt (system + messages), in characters. A pasted 10-minute speech
// plus K's instructions is well under this.
const MAX_IN_CHARS = 40000;
// New devices one network may register per day (stops scripts rotating tokens).
const NEW_DEVICES_PER_NETWORK = 50;
// Site-wide AI budget per month in US dollars; set MONTHLY_BUDGET_USD in Netlify
// to change it (0 turns the cap off). Prices are per token, for Claude Sonnet.
const MONTHLY_BUDGET_USD = parseFloat(process.env.MONTHLY_BUDGET_USD || "15");
const IN_RATE  = parseFloat(process.env.PRICE_IN_PER_M  || "3")  / 1e6;
const OUT_RATE = parseFloat(process.env.PRICE_OUT_PER_M || "15") / 1e6;
function utcDate() { return new Date().toISOString().slice(0, 10); }
function limitReply(corsHeaders, token, status, error, message, extra) {
  return {
    statusCode: status,
    headers: { ...corsHeaders, "content-type": "application/json", "X-Client-Token": token },
    body: JSON.stringify({ error, message, ...(extra || {}) })
  };
}

// Generate a random token (called server-side for new clients)
function generateToken() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let token = "tmc_";
  for (let i = 0; i < 16; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

// Key helpers
function dayKey(token, featureId) {
  const d = new Date();
  return `${token}:day:${featureId ? featureId + ":" : ""}${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
}
function monthKey(token) {
  const d = new Date();
  return `${token}:month:${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}`;
}
// Token-accounting keys. Separate from the call counters above so the
// rate-limiting logic stays untouched.
function tokKey(token) {
  const d = new Date();
  return `${token}:tok:${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}`;
}
// Site-wide aggregate — the number that actually maps to the monthly bill.
function tokKeyGlobal() {
  const d = new Date();
  return `_all:tok:${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}`;
}
// Per-feature aggregate — shows which features are driving cost.
function tokKeyFeature(featureId) {
  const d = new Date();
  return `_feat:${featureId}:tok:${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}`;
}

// Read {in,out,calls}, add the new usage, write it back.
async function addTokens(store, key, inTok, outTok) {
  let acc = { in: 0, out: 0, calls: 0 };
  try {
    const raw = await store.get(key);
    if (raw) acc = { ...acc, ...JSON.parse(raw) };
  } catch { /* missing or malformed — start fresh */ }
  acc.in    += inTok;
  acc.out   += outTok;
  acc.calls += 1;
  await store.set(key, JSON.stringify(acc));
}

exports.handler = async (event) => {
  // Classic functions must hand the event to Blobs before getStore() works
  try { if (typeof connectLambda === "function") connectLambda(event); } catch (e) { console.error("connectLambda failed:", e.message); }
  // CORS — allow requests from your Netlify domain + localhost dev
  const origin = event.headers["origin"] || "";
  const allowedOrigins = [
    "https://tmcompanion.netlify.app",
    "http://localhost:8888",
    "http://localhost:3000"
  ];
  const corsOrigin = allowedOrigins.includes(origin) ? origin : allowedOrigins[0];

  const corsHeaders = {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Headers": "Content-Type, X-Client-Token, X-Feature-Id, X-Owner-Key, X-Grace",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Expose-Headers": "X-Client-Token, X-Usage-Day, X-Usage-Month"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  // ── Owner-only cost dashboard ──
  // GET /.netlify/functions/ai?stats=<OWNER_KEY> returns this month's token
  // totals with cost already worked out. Read-only, no effect on the AI path.
  if (event.httpMethod === "GET" && event.queryStringParameters?.stats) {
    const ownerKey = process.env.OWNER_KEY;
    if (!ownerKey || event.queryStringParameters.stats !== ownerKey) {
      return { statusCode: 404, headers: corsHeaders, body: "Not found" };
    }
    try {
      const s = getStore("tmc-usage");
      const readAcc = async (k) => {
        try {
          const raw = await s.get(k);
          return raw ? JSON.parse(raw) : { in: 0, out: 0, calls: 0 };
        } catch { return { in: 0, out: 0, calls: 0 }; }
      };
      // Sonnet 4.6 pricing, USD per token
      const costOf = (a) => +(a.in * IN_RATE + a.out * OUT_RATE).toFixed(4);

      const total = await readAcc(tokKeyGlobal());
      const features = {};
      for (const f of Object.keys(DAILY_LIMITS)) {
        const a = await readAcc(tokKeyFeature(f));
        if (a.calls > 0) features[f] = { ...a, costUSD: costOf(a) };
      }
      const month = new Date().toISOString().slice(0, 7);
      return {
        statusCode: 200,
        headers: { ...corsHeaders, "content-type": "application/json" },
        body: JSON.stringify({
          month,
          total: { ...total, costUSD: costOf(total) },
          avgCostPerCall: total.calls ? +(costOf(total) / total.calls).toFixed(5) : 0,
          byFeature: features
        }, null, 2)
      };
    } catch (err) {
      return {
        statusCode: 500,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Stats unavailable: " + err.message })
      };
    }
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: corsHeaders, body: "Method not allowed" };
  }

  // ── Token resolution ──
  let token = (event.headers["x-client-token"] || "").trim();
  const isNewToken = !token || token.length < 10;
  if (isNewToken) token = generateToken();

  // Sanitise: only allow alphanumeric + underscore, max 32 chars
  token = token.replace(/[^a-z0-9_]/g, "").slice(0, 32);
  if (!token) token = generateToken();

  // ── Feature ID for per-feature rate limiting ──
  const featureId = (event.headers["x-feature-id"] || "default").replace(/[^a-z\-]/g, "");
  const dailyLimit = DAILY_LIMITS[featureId] || DAILY_LIMITS["default"];
  const grace = (event.headers["x-grace"] || "") === "1" ? GRACE : 0;
  const _ownerKey = process.env.OWNER_KEY || "";
  const _isOwner = !!_ownerKey && (event.headers["x-owner-key"] || "").trim() === _ownerKey;

  // ── Rate limit check via Netlify Blobs ──
  let dayUsage = 0, monthUsage = 0;
  let store;
  try {
    store = getStore("tmc-usage");
    const dk = dayKey(token, featureId);
    const mk = monthKey(token);

    const [dayRaw, monthRaw] = await Promise.all([
      store.get(dk).catch(() => null),
      store.get(mk).catch(() => null)
    ]);

    dayUsage   = dayRaw   ? parseInt(dayRaw,   10) || 0 : 0;
    monthUsage = monthRaw ? parseInt(monthRaw, 10) || 0 : 0;

    // Check limits
    if (!_isOwner && dayUsage >= dailyLimit + grace) {
      return {
        statusCode: 429,
        headers: {
          ...corsHeaders,
          "X-Client-Token":  token,
          "X-Usage-Day":     String(dayUsage),
          "X-Usage-Month":   String(monthUsage),
          "X-Limit-Day":     String(dailyLimit),
          "X-Limit-Month":   String(MONTHLY_LIMIT),
          "X-Limit-Feature": featureId
        },
        body: JSON.stringify({
          error: "daily_limit_reached",
          feature: featureId,
          used: dayUsage,
          limit: dailyLimit,
          message: `Daily limit reached for this feature (${dayUsage}/${dailyLimit}). Resets at midnight UTC.`
        })
      };
    }

    if (!_isOwner && monthUsage >= MONTHLY_LIMIT + grace) {
      return {
        statusCode: 429,
        headers: {
          ...corsHeaders,
          "X-Client-Token":  token,
          "X-Usage-Day":     String(dayUsage),
          "X-Usage-Month":   String(monthUsage),
          "X-Limit-Month":   String(MONTHLY_LIMIT)
        },
        body: JSON.stringify({
          error: "monthly_limit_reached",
          used: monthUsage,
          limit: MONTHLY_LIMIT,
          message: `Monthly AI limit reached (${monthUsage}/${MONTHLY_LIMIT}). Resets on the 1st.`
        })
      };
    }

    if (!_isOwner) {
      // A device the server has not seen before counts against its network's daily allowance
      const tk = `_tok:${token}`;
      const known = await store.get(tk);
      if (!known) {
        if (monthUsage === 0) {
          const ip = (event.headers["x-nf-client-connection-ip"] || (event.headers["x-forwarded-for"] || "").split(",")[0] || "unknown").trim();
          const nk = `_newdev:${ip}:${utcDate()}`;
          const n = parseInt((await store.get(nk)) || "0", 10) || 0;
          if (n >= NEW_DEVICES_PER_NETWORK) {
            console.warn(`[guard] new-device limit for network ${ip}`);
            return limitReply(corsHeaders, token, 429, "new_device_limit",
              "Too many new devices on this network today. AI features will work on this device tomorrow.");
          }
          await store.set(nk, String(n + 1));
        }
        await store.set(tk, "1");
      }

      // Site-wide monthly budget
      if (MONTHLY_BUDGET_USD > 0) {
        let g = {};
        try { g = JSON.parse((await store.get(tokKeyGlobal())) || "{}"); } catch {}
        const spent = (g.in || 0) * IN_RATE + (g.out || 0) * OUT_RATE;
        if (spent >= MONTHLY_BUDGET_USD) {
          console.warn(`[guard] monthly budget reached: $${spent.toFixed(2)} of $${MONTHLY_BUDGET_USD}`);
          return limitReply(corsHeaders, token, 429, "budget_reached",
            "K has used up this month's coaching budget. AI features return on the 1st.");
        }
      }
    }
  } catch (blobErr) {
    // Without the usage store the limits can't be checked, so AI waits until it is back
    console.error("Blob store unavailable:", blobErr.message);
    if (!_isOwner) {
      return limitReply(corsHeaders, token, 503, "usage_unavailable",
        "K can't reach my notes right now. Try again in a minute.");
    }
  }

  // ── Parse request body ──
  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Invalid JSON body" })
    };
  }

  const { model: _clientModel, max_tokens, system, messages } = body;

  // ── Model enforcement ──
  // Default: lock everyone to one Sonnet model (cost control for pooled backend).
  // Owner bypass: send X-Owner-Key header matching OWNER_KEY env var to
  // unlock any model — including Opus. This header is never exposed in the UI.
  const ownerKey = process.env.OWNER_KEY || "";
  const clientOwnerKey = (event.headers["x-owner-key"] || "").trim();
  const isOwner = ownerKey && clientOwnerKey === ownerKey;

  // Default model: set CLAUDE_MODEL in Netlify to change it without a code push.
  const DEFAULT_MODEL = (process.env.CLAUDE_MODEL || "claude-sonnet-4-6").trim();
  // Owner may ask for an Opus model for testing; anything else uses the default.
  const model = (isOwner && _clientModel && /^claude-opus/.test(_clientModel))
    ? _clientModel
    : DEFAULT_MODEL;

  // ── Size caps ──
  const inChars = JSON.stringify(system || "").length + JSON.stringify(messages || []).length;
  if (!isOwner && inChars > MAX_IN_CHARS) {
    console.warn(`[guard] prompt too long: ${inChars} chars, feature=${featureId}`);
    return limitReply(corsHeaders, token, 413, "too_long", "That's too long for K. Try a shorter piece.");
  }
  const maxOut = Math.max(1, Math.min(parseInt(max_tokens, 10) || 1024, isOwner ? 16000 : MAX_OUT_TOKENS));

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "messages array is required" })
    };
  }

  // ── Call Anthropic ──
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Server configuration error: missing API key" })
    };
  }

  // Where to send the request. Defaults to Anthropic; set ANTHROPIC_BASE_URL in Netlify
  // to use a third-party API seller / gateway (e.g. https://api.seller.com or …/v1).
  const baseUrl = (process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com").trim().replace(/\/+$/, "");
  const endpoint = /\/v1$/.test(baseUrl) ? baseUrl + "/messages" : baseUrl + "/v1/messages";
  const isOfficial = /^https:\/\/api\.anthropic\.com$/.test(baseUrl);
  // How the key is sent: x-api-key (Anthropic), bearer (most sellers), or both.
  // Default: x-api-key for Anthropic, both for anyone else.
  const authStyle = (process.env.ANTHROPIC_AUTH_STYLE || (isOfficial ? "x-api-key" : "both")).trim().toLowerCase();
  const authHeaders = {};
  if (authStyle !== "bearer") authHeaders["x-api-key"] = apiKey;
  if (authStyle !== "x-api-key") authHeaders["Authorization"] = "Bearer " + apiKey;

  const callAnthropic = withThinking => fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type":      "application/json",
      "anthropic-version": "2023-06-01",
      ...authHeaders
    },
    body: JSON.stringify({
      model:      model,
      max_tokens: maxOut,
      system:     system     || "",
      messages,
      // Sonnet/Opus/Haiku 5.5 think before answering by default, which uses
      // up max_tokens and can leave no text. K's replies don't need it.
      ...(withThinking && /^claude-[a-z]+-5-5/.test(model) ? { thinking: { type: "between_tools" } } : {})
    })
  });

  let anthropicResp;
  try {
    anthropicResp = await callAnthropic(true);
    // Some gateways reject the thinking setting: try once more without it.
    if (anthropicResp.status === 400 && /^claude-[a-z]+-5-5/.test(model)) {
      const errText = await anthropicResp.clone().text();
      if (/thinking/i.test(errText)) anthropicResp = await callAnthropic(false);
    }
  } catch (fetchErr) {
    return {
      statusCode: 502,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Failed to reach the AI server (" + endpoint + "): " + fetchErr.message })
    };
  }

  const responseText = await anthropicResp.text();

  if (!anthropicResp.ok) {
    return {
      statusCode: anthropicResp.status,
      headers: corsHeaders,
      body: responseText
    };
  }

  // ── Pull real token counts out of the Anthropic response ──
  // These are the actual billed numbers, not estimates from max_tokens.
  let inTok = 0, outTok = 0;
  try {
    const parsed = JSON.parse(responseText);
    inTok  = parsed?.usage?.input_tokens  || 0;
    outTok = parsed?.usage?.output_tokens || 0;
  } catch { /* non-JSON body — leave at 0 */ }

  // Log every call so the numbers are visible in the Netlify function log
  // even if the blob store is unavailable.
  console.log(`[tokens] feature=${featureId} in=${inTok} out=${outTok} model=${model}`);

  // ── Increment usage counters (fire-and-forget, don't block response) ──
  if (store) {
    const dk = dayKey(token, featureId);
    const mk = monthKey(token);
    Promise.all([
      store.set(dk, String(dayUsage + 1)),
      store.set(mk, String(monthUsage + 1)),
      // Token accounting: per-user, site-wide, and per-feature.
      addTokens(store, tokKey(token),              inTok, outTok),
      addTokens(store, tokKeyGlobal(),             inTok, outTok),
      addTokens(store, tokKeyFeature(featureId),   inTok, outTok)
    ]).catch(err => console.error("Usage increment failed:", err.message));
  }

  // ── Return response with usage headers ──
  return {
    statusCode: 200,
    headers: {
      ...corsHeaders,
      "content-type":    "application/json",
      "X-Client-Token":  token,
      "X-Usage-Day":     String(dayUsage + 1),
      "X-Usage-Month":   String(monthUsage + 1),
      "X-Limit-Day":     String(dailyLimit),
      "X-Limit-Month":   String(MONTHLY_LIMIT)
    },
    body: responseText
  };
};
