# Prompt: make tutorial videos for a web app

Paste everything below the line into a new Claude Code session opened on
the app's repository. Fill in the [brackets] first.

---

I want a series of short vertical tutorial videos for my web app,
[APP NAME] ([one line on what it does and who it's for]). Tagline:
"[TAGLINE]". Live site: [URL]. Disclaimer to show on covers and end card,
if any: "[DISCLAIMER, or delete this line]".

## Episodes

Make one episode at a time and show me each before starting the next.
[List them, one feature per episode, e.g.:
01 [Feature] — [what the viewer should learn]
02 [Feature] — ...]

If you think an episode should be split, merged or reordered, tell me
before you build it.

## How to build them

- Record the real app, not mockups. Use Playwright (Chromium) to record a
  1080×1920 "stage" page that shows the app inside an iframe in a phone
  frame, scaled up so the phone fills most of the screen. Load the app
  from the local repo (file:// or a local dev server). Launch Chromium
  with --disable-web-security --allow-file-access-from-files if the stage
  needs to read the iframe's DOM.
- Convert with ffmpeg to H.264 MP4 (yuv420p, crf 18, +faststart), and trim
  the blank start so the video opens on the cover. Also save the first
  second as a PNG cover still.
- Put each episode in its own script (scripts/tutorials/NN-name.js) that I
  can re-run after the app changes. Shared stage in stage.html. Output
  videos go in an ignored out/ folder, not in git.
- Never depend on live AI, network calls or random data. Stub them in the
  page with realistic sample content, so every recording comes out the
  same. Tell me which parts are sample content.
- Drive the app the way a user would (taps, typing) where it's quick.
  Where a real step takes too long (recording a speech, waiting for a
  reply), set the app's state directly and say so.

## Style

- Each video: cover (about 2 s) → walkthrough → end card (about 2.5 s).
  30–40 seconds total, 40 at most. Move fast; not every screen needs a
  highlight.
- Cover: light background, masthead with the app icon, name and tagline,
  a tag pill ("TUTORIAL 01 · FEATURE NAME"), a big two- or three-line
  headline with the last line in italic serif, a framed, tilted phone
  screenshot of that feature, a short subtitle, and the disclaimer at the
  bottom. The headline must say what the feature does: a question the
  viewer recognises ("Interview next week? Practice here.") or a plain
  statement ("Every role, made easy."). Not every cover has to be a
  question. The subtitle must be readable at phone size and must never
  touch the phone image.
- Highlights: to point at something, zoom the camera in on it, draw a
  rounded box around it and show a short caption card (small kicker,
  bold title, optional one-line sub) next to it. Short captions, plain
  words.
- The highlight box and caption must fade out completely BEFORE the camera
  moves or the screen changes, then appear again only once the new
  position is still. Never let a box slide, lag or track a moving
  element.
- Show taps with a small ripple.
- Make sure the element is fully on screen and not hidden under the phone
  frame before highlighting it. Scroll inside the app, never the stage.
- End card: app icon, name, one-line description, URL, disclaimer.

## Checking

Before you show me an episode, sample a frame every 0.6 s into a contact
sheet and look at it yourself: every highlight lands on the right thing,
every caption is readable, nothing is cut off, and the length is under
40 s. Fix what you find, then send me the MP4 and the cover PNG.

Commit each episode's script to my working branch when it's done. Don't
deploy or change the app itself unless I ask.
