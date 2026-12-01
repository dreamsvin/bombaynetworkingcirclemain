"""Find the beats in public/audio/music.mp3 so the cuts and card changes can snap to them.

    python scripts/beats.py [public-dir]

Writes public/audio/beats.json  {"tempo": bpm, "beats": [seconds, ...]}
Needs: pip install librosa soundfile
"""

import json
import sys
from pathlib import Path

import librosa

root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "public"
src = root / "audio" / "music.mp3"
if not src.exists():
    print(f"No {src}. The video will use its nominal timings.")
    sys.exit(0)

y, sr = librosa.load(str(src), sr=22050, mono=True)
tempo, frames = librosa.beat.beat_track(y=y, sr=sr, units="frames")
times = librosa.frames_to_time(frames, sr=sr).tolist()
bpm = float(tempo[0] if hasattr(tempo, "__len__") else tempo)
(root / "audio" / "beats.json").write_text(json.dumps({"tempo": round(bpm, 2), "beats": [round(t, 3) for t in times]}))
print(f"{len(times)} beats at ~{bpm:.0f} bpm -> {root / 'audio' / 'beats.json'}")
