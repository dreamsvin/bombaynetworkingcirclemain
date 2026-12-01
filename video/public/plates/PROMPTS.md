# AI footage prompts: JitoCoreTeam plates

**How to generate:** make a still first, then turn it into video (image-to-video). 9:16, 5–10 seconds, no text or logos.
Save each clip here as `s1_keyboard.mp4`, `s2_glasses.mp4`, `s3_desk.mp4` and `s4_laptop.mp4`, then run `scripts/prep_plates.sh`.

**Negative prompt (use on every shot):**
text, logo, watermark, face looking at camera, distorted hands, camera shake, fast motion, daylight, blue light

---

## S1: keyboard → `s1_keyboard.mp4`
Top-down shot of a dark space-grey laptop keyboard, pitch-black room, white key backlight, faint warm orange spill from the left, locked-off camera, no hands, cinematic, 35mm grain.

## S2: glasses → `s2_glasses.mp4`
Extreme close-up side profile of a young Indian man in brown tortoiseshell rectangular glasses looking down at a laptop, warm orange lamp reflecting as bokeh dots in the lens, dark background, shallow depth of field, very slow push-in and rack focus.

## S3: desk → `s3_desk.mp4`
Wide shot from directly behind a young man at a wooden desk in a dark room typing on a laptop, small desk lamp throwing an orange glow on a bare wall, lots of empty wall space around his head, locked-off tripod, he barely moves, 8–10s.

## S4: laptop → `s4_laptop.mp4`
Over-the-shoulder shot past a dark out-of-focus head to a laptop showing a dark editing app with a plain white rectangle in the centre of the screen, orange glow behind, static camera with an extremely slow push-in.

---

### After generating
1. `scripts/prep_plates.sh`: crop to 1080x1920 at 30fps and apply the shared warm grade. Short clips get extended.
2. `python scripts/make_matte.py`: cut the man out of S3 so back cards pass behind his head.
3. `python scripts/find_screen.py --debug`: track the white rectangle in S4. Check `s4_corners_debug.jpg`.
4. In `src/jito/config.ts`, set `CAROUSEL.centerY` to the height of the man's head in S3.
