#!/usr/bin/env python3
"""Make Italian captions + transcripts for the testimonial videos (run on your own PC).

  pip install faster-whisper
  python3 tools/make-captions.py            # reads assets/video/video-N.mp4

Writes assets/captions/video-N.it.vtt and tools/transcript-N.txt.
The speech model is a first draft: someone must listen and correct every line
(names, medical terms, numbers) before publishing. Then add
data-captions="assets/captions/video-N.it.vtt" to the matching <button class="vid">
in index.html and paste the corrected text into a transcript block.
"""
import pathlib
from faster_whisper import WhisperModel

root = pathlib.Path(__file__).resolve().parent.parent
(root / "assets/captions").mkdir(parents=True, exist_ok=True)
model = WhisperModel("large-v3", device="cpu", compute_type="int8")

def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"

for n in (1, 2, 3):
    segs, _ = model.transcribe(str(root / f"assets/video/video-{n}.mp4"), language="it", vad_filter=True)
    segs = list(segs)
    vtt = ["WEBVTT", ""] + [f"{ts(s.start)} --> {ts(s.end)}\n{s.text.strip()}\n" for s in segs]
    (root / f"assets/captions/video-{n}.it.vtt").write_text("\n".join(vtt), encoding="utf-8")
    (root / f"tools/transcript-{n}.txt").write_text(" ".join(s.text.strip() for s in segs), encoding="utf-8")
    print("video", n, len(segs), "segments")
