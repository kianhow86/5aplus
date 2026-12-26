# Tutorial videos

Short vertical (1080×1920) walkthroughs recorded from the real app, with a cover,
zoomed highlights with notes, and an end card. Re-run a script after the app changes
and the video updates.

```
node scripts/tutorials/01-table-topics.js
```

Needs Playwright with Chromium, and ffmpeg. The video and its cover still are written to
`scripts/tutorials/out/` (not committed).

- `stage.html`: the frame around the app (cover, phone, highlight box, notes, end card).
- `01-table-topics.js`: Tutorial 01, Table Topics, every day.
- `02-ask-k.js`: Tutorial 02, Ask K, any time.
- `03-next-speech.js`: Tutorial 03, Your next speech, ready.
- `04-meeting-roles.js`: Tutorial 04, Meeting roles, made easy.
- `05-real-world.js`: Tutorial 05, Interview next week? Practice here.
- `06-your-home.js`: Tutorial 06, Your app, your way.
- `assets/`: images used on covers.

Coaching text, Highlights cards and names in the videos are sample data, so the videos
never depend on the live AI.
