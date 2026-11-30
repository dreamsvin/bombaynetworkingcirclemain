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
