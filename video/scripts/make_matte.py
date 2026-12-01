"""Cut the man out of every frame of the prepped s3 desk clip with rembg.

    python scripts/make_matte.py [public-dir]

Reads  public/plates/s3_desk_prepped.mp4   (run scripts/prep_plates.sh first)
Writes public/plates/s3_matte/00000.webp …  (1080x1920, transparent outside the person)
       public/plates/s3_matte/manifest.json

The carousel layers: clip, back cards, this cut-out, front cards.
Needs: pip install "rembg[cpu]" opencv-python-headless pillow
"""

import json
import sys
from pathlib import Path

import cv2
from PIL import Image
from rembg import new_session, remove

root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "public"
src = root / "plates" / "s3_desk_prepped.mp4"
out = root / "plates" / "s3_matte"

if not src.exists():
    print(f"No {src}. Run scripts/prep_plates.sh first.")
    sys.exit(0)
out.mkdir(parents=True, exist_ok=True)
for old in out.glob("*.webp"):
    old.unlink()

session = new_session("u2net_human_seg")
cap = cv2.VideoCapture(str(src))
total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
i = 0
while True:
    ok, frame = cap.read()
    if not ok:
        break
    rgb = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    cut = remove(rgb, session=session, post_process_mask=True)
    cut.save(out / f"{i:05d}.webp", "WEBP", quality=92, method=4)
    i += 1
    if i % 25 == 0:
        print(f"{i}/{total}", flush=True)
cap.release()

(out / "manifest.json").write_text(json.dumps({"frames": i, "ext": "webp"}))
print(f"Wrote {i} frames to {out}")
