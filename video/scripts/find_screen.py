"""Track the four corners of the white rectangle on the laptop screen in the prepped s4 clip.

    python scripts/find_screen.py [public-dir] [--debug]

Reads  public/plates/s4_laptop_prepped.mp4
Writes public/plates/s4_corners.json  {"corners": [[[x,y] TL, TR, BR, BL], ...one per frame]}
       With --debug, also public/plates/s4_corners_debug.jpg (first frame with the quad drawn).

The end card is corner-pinned onto these points with a CSS matrix3d.
Needs: pip install opencv-python-headless numpy
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np

args = [a for a in sys.argv[1:] if not a.startswith("--")]
debug = "--debug" in sys.argv
root = Path(args[0]) if args else Path(__file__).resolve().parent.parent / "public"
src = root / "plates" / "s4_laptop_prepped.mp4"
dst = root / "plates" / "s4_corners.json"
if not src.exists():
    print(f"No {src}. Run scripts/prep_plates.sh first.")
    sys.exit(0)


def order(pts: np.ndarray) -> np.ndarray:
    """TL, TR, BR, BL."""
    s = pts.sum(axis=1)
    d = np.diff(pts, axis=1).ravel()
    return np.array([pts[np.argmin(s)], pts[np.argmin(d)], pts[np.argmax(s)], pts[np.argmax(d)]], dtype=float)


def find_quad(frame: np.ndarray):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)
    # the rectangle is the brightest large flat area; use a high adaptive cut-off
    thr = max(170, int(np.percentile(gray, 99.0)) - 35)
    _, mask = cv2.threshold(gray, thr, 255, cv2.THRESH_BINARY)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    h, w = gray.shape
    best = None
    for c in sorted(contours, key=cv2.contourArea, reverse=True)[:5]:
        area = cv2.contourArea(c)
        if area < 0.004 * w * h:
            break
        hull = cv2.convexHull(c)
        approx = cv2.approxPolyDP(hull, 0.03 * cv2.arcLength(hull, True), True)
        if len(approx) == 4:
            best = order(approx.reshape(4, 2).astype(float))
            break
        # fall back to the minimum-area rectangle of the blob
        best = order(cv2.boxPoints(cv2.minAreaRect(c)))
        break
    return best


cap = cv2.VideoCapture(str(src))
quads, first = [], None
last = None
while True:
    ok, frame = cap.read()
    if not ok:
        break
    if first is None:
        first = frame.copy()
    q = find_quad(frame)
    if q is None:
        q = last
    quads.append(q)
    last = q if q is not None else last
cap.release()

if not any(q is not None for q in quads):
    print("No white rectangle found. The end card will show full screen instead.")
    sys.exit(0)

# fill any leading gaps, then smooth over 5 frames to remove jitter
firstgood = next(q for q in quads if q is not None)
quads = [q if q is not None else firstgood for q in quads]
arr = np.stack(quads)
k = 2
smooth = np.stack([arr[max(0, i - k): i + k + 1].mean(axis=0) for i in range(len(arr))])

dst.write_text(json.dumps({"corners": np.round(smooth, 2).tolist()}))
print(f"Wrote {len(smooth)} frames of corners to {dst}")
print("First frame:", np.round(smooth[0]).astype(int).tolist())

if debug and first is not None:
    cv2.polylines(first, [smooth[0].astype(np.int32)], True, (0, 255, 0), 4)
    cv2.imwrite(str(root / "plates" / "s4_corners_debug.jpg"), first)
