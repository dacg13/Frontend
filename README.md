# PicMed Frontend

Cinematic, scroll-driven editorial landing page for **PicMed** — transforming handwritten medical prescriptions into clear, organized medicine schedules.

## Stack

- **React 18** + **Vite 5**
- **GSAP + ScrollTrigger** for the pinned multi-chapter scroll transformation
- **Lucide React** icons
- **Instrument Serif** & **DM Sans** typography

## Getting Started

```bash
npm install
npm run dev
```

## Integrating Your Google Flow Video

1. Place your generated Flow `.mp4` inside `public/` (for example, `public/prescription-flow.mp4`).
2. Create `.env.local` with:
   ```env
   VITE_PRESCRIPTION_VIDEO_URL=/prescription-flow.mp4
   ```
3. For smooth frame-by-frame reverse scrubbing, encode with frequent keyframes:
   ```bash
   ffmpeg -i input.mp4 -g 1 -pix_fmt yuv420p prescription-flow.mp4
   ```

When `VITE_PRESCRIPTION_VIDEO_URL` is unset, `HeroTransformation` renders the interactive scroll-scrubbed fountain pen and paper-to-card sequence.
