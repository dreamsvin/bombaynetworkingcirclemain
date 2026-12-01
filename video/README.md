# BNC videos (Remotion)

A separate package from the Next.js site, with its own dependencies.

```bash
cd video
npm install
npm run studio          # opens Remotion Studio at http://localhost:3000
npm run render          # out/brand-intro.mp4 (1920×1080)
npm run render:square   # out/brand-intro-square.mp4 (1080×1080)
npm run still           # out/brand-intro.png
```

- Compositions are registered in `src/Root.tsx`.
- Brand colours live in `src/theme.ts` (they mirror `tokens/design-tokens.json`).
- Put images, audio and video in `video/public/` and load them with `staticFile("name.ext")`.
- The headline and tagline are props, so you can edit them in Studio's right-hand panel.

## JitoCoreTeam (1080×1920, 22s)

Everything editable (text, team, timings, colours, ring position) is in `src/jito/config.ts`.

```bash
npm run stills:jito     # out/stills/jito-{40,100,200,400,600}.png
npm run render:jito     # out/jito-core-team.mp4 (h264, crf 18)
```

Optional media (the video renders with or without each one):

| File | Used for | Without it |
| --- | --- | --- |
| `public/plates/s1_keyboard.mp4` … `s4_laptop.mp4` | background clips (prompts in `public/plates/PROMPTS.md`) | dark room with an orange glow; code-built keyboard in scene 1 |
| `public/team/<first-last>.jpg` | member photos | initials card |
| `public/brand/logo.png` | end card logo | "JITO APEX YOUTH" wordmark |
| `public/audio/music.mp3` | music; cuts and card changes snap to its beats | silent, nominal timings |

After adding clips or music, run the pipeline once. It needs ffmpeg and `pip install "rembg[cpu]" opencv-python-headless librosa soundfile pillow`.

```bash
npm run plates   # grade and crop the clips, cut out the man in s3, track the laptop screen in s4, find beats
```

Media files are git-ignored because this repo is public.
