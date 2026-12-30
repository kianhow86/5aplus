"""Tutorial voiceovers with ElevenLabs.

Run from the repo root, after recording a tutorial (which writes out/<name>-marks.json):

    python3 scripts/tutorials/voice.py --voice-name George           # all tutorials
    python3 scripts/tutorials/voice.py --voice-name George 01 04     # some
    python3 scripts/tutorials/voice.py --lines --voice-id ID         # before recording: how long each line is
    python3 scripts/tutorials/voice.py --list-voices
    python3 scripts/tutorials/voice.py --voice-id IKne3meq5aSn9XLyUdCD   # Charlie

Reads the lines from VOICEOVER-TUTORIALS.md (the cover line, one line per caption,
the end-card line, plus optional "+N" rows said N seconds after the line before), generates each with ElevenLabs text to speech, places it when its
caption appears, speeds it up a little (at most 12%) if it would run into the next
caption, and writes out/<name>-vo.mp4 (the video unchanged, plus the voice).

The SDK reads ELEVENLABS_API_KEY. In the cloud session the network proxy supplies the
real key, so a placeholder value is enough:  ELEVENLABS_API_KEY=proxy-injected
Generated clips are cached in out/voice/ by text, voice and settings, so a re-run only
generates lines that changed.
"""
import argparse, hashlib, json, os, re, subprocess, sys

from elevenlabs import ElevenLabs, VoiceSettings

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
SCRIPT = os.path.join(HERE, "VOICEOVER-TUTORIALS.md")
NAMES = {"01": "01-table-topics", "02": "02-ask-k", "03": "03-next-speech",
         "04": "04-meeting-roles", "05": "05-real-world", "06": "06-your-home"}
MODEL = "eleven_v4"
SETTINGS = dict(stability=0.5, similarity_boost=0.75)
MAX_SPEEDUP = 1.12
GAP = 0.12  # seconds of air before the next line
END_DELAY = 0.45  # the closing line waits a beat after the end card appears


def parse_script():
    """{'01': ['cover line', 'caption line', ..., 'end line'], ...}"""
    lines, cur = {}, None
    for row in open(SCRIPT, encoding="utf-8"):
        m = re.match(r"^## (\d\d) ", row)
        if m:
            cur = m.group(1); lines[cur] = []; continue
        if cur and row.startswith("|") and not row.startswith("|---") and "On screen" not in row:
            cells = [c.strip() for c in row.strip().strip("|").split("|")]
            if len(cells) >= 2 and cells[1]:
                lines[cur].append((cells[0], cells[1]))
    return lines


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", path]).decode().strip())


def find_voice(client, name):
    want = name.lower()
    for v in client.voices.get_all().voices:
        if v.name.lower() == want or v.name.lower().startswith(want + " "):
            return v.voice_id, v.name
    sys.exit(f"No voice named {name!r} in this account. Try --list-voices, or add it from the Voice Library first.")


def tts(client, text, voice_id):
    os.makedirs(os.path.join(OUT, "voice"), exist_ok=True)
    key = hashlib.sha1(json.dumps([text, voice_id, MODEL, SETTINGS]).encode()).hexdigest()[:16]
    path = os.path.join(OUT, "voice", key + ".mp3")
    if not os.path.exists(path):
        audio = client.text_to_speech.convert(text=text, voice_id=voice_id, model_id=MODEL,
                                              voice_settings=VoiceSettings(**SETTINGS),
                                              output_format="mp3_44100_128")
        with open(path, "wb") as f:
            for chunk in audio:
                f.write(chunk)
    trimmed = path[:-4] + "-trim.wav"
    if not os.path.exists(trimmed):  # drop the silence ElevenLabs leaves at each end
        sr = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af",
                        f"{sr},areverse,{sr},areverse", trimmed], check=True)
    return trimmed


def build(client, num, lines, voice_id):
    name = NAMES[num]
    video = os.path.join(OUT, name + ".mp4")
    marks = json.load(open(os.path.join(OUT, name + "-marks.json")))
    caps = [m["t"] for m in marks if m["k"] in ("cap", "focus")]
    end = [m["t"] for m in marks if m["k"] == "end"]
    anchors = [0.35] + caps + [t + END_DELAY for t in end]
    main = [l for l in lines if not l[0].startswith("+")]
    if len(anchors) != len(main):
        sys.exit(f"{name}: {len(main)} script lines but {len(anchors)} moments in the video "
                 f"({len(caps)} captions). Check the table in VOICEOVER-TUTORIALS.md.")
    starts, k = [], 0
    for cue, _ in lines:   # "+N" rows: N seconds after the line before
        if cue.startswith("+"):
            starts.append(starts[-1] + float(cue[1:].rstrip("s")))
        else:
            starts.append(anchors[k]); k += 1
    cues = [cue for cue, _ in lines]
    lines = [text for _, text in lines]
    total = duration(video)
    clips, report = [], []
    for i, (text, t0) in enumerate(zip(lines, starts)):
        path = tts(client, text, voice_id)
        d = duration(path)
        room = (starts[i + 1] if i + 1 < len(starts) else total) - t0 - GAP
        speed = 1.0
        if d > room:
            speed = min(MAX_SPEEDUP, d / max(room, 0.1))
        fits = d / speed <= room + 0.02
        clips.append((path, t0, speed))
        out = next((m["t"] for m in marks if m["k"] == "off" and m["t"] > starts[i] + 0.3), None)
        early = t0 + d / speed - out if out and not cues[i].startswith("(") else 0
        cut = f"  ! screen moves on {early:.2f}s before the line ends" if early > 0.05 else ""
        report.append(f"  {t0:5.2f}s  {d:4.2f}s{'' if speed == 1 else f' x{speed:.2f}'}{'' if fits else '  ! runs over'}{cut}  {text}")
    inputs, filters = ["-i", video], []
    for j, (path, t0, speed) in enumerate(clips):
        inputs += ["-i", path]
        chain = f"[{j + 1}:a]aresample=48000"
        if speed != 1.0:
            chain += f",atempo={speed:.3f}"
        chain += f",adelay={int(t0 * 1000)}:all=1[a{j}]"
        filters.append(chain)
    filters.append("".join(f"[a{j}]" for j in range(len(clips))) +
                   f"amix=inputs={len(clips)}:normalize=0,apad,atrim=0:{total:.3f}[vo]")
    dst = os.path.join(OUT, name + "-vo.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                    "-map", "0:v", "-map", "[vo]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", dst], check=True)
    print(f"{name}-vo.mp4")
    print("\n".join(report))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("which", nargs="*", help="tutorial numbers, e.g. 01 04 (default: all)")
    ap.add_argument("--voice-name", default="George")
    ap.add_argument("--voice-id", help="use this voice ID directly (overrides --voice-name)")
    ap.add_argument("--list-voices", action="store_true")
    ap.add_argument("--lines", action="store_true", help="only make the clips and write out/voice-lines.json, for pace.js")
    a = ap.parse_args()
    client = ElevenLabs()
    if a.list_voices:
        for v in client.voices.get_all().voices:
            print(f"{v.name}  ({v.category})")
        return
    if a.voice_id:
        voice_id, vname = a.voice_id, a.voice_id
    else:
        voice_id, vname = find_voice(client, a.voice_name)
    print(f"Voice: {vname}")
    script = parse_script()
    if a.lines:
        data = {num: [{"text": text, "dur": round(duration(tts(client, text, voice_id)), 2)} for _, text in lines]
                for num, lines in script.items()}
        json.dump(data, open(os.path.join(OUT, "voice-lines.json"), "w"), ensure_ascii=False, indent=1)
        for num, lines in data.items():
            print(num, f"{sum(l['dur'] for l in lines):.1f}s of voice in {len(lines)} lines")
        return
    for num in (a.which or sorted(NAMES)):
        build(client, num, script[num], voice_id)


if __name__ == "__main__":
    main()
