# PicMed Frontend

Cinematic, scroll-driven editorial landing page for **PicMed** — transforming handwritten medical prescriptions into clear, organized medicine schedules.

## Stack

- **React 18** + **Vite 5**
- **GSAP + ScrollTrigger** for the pinned multi-chapter scroll transformation
- **Three.js** (`GLTFLoader` + `RoomEnvironment` PBR lighting) for the interactive 3D clipboard and fountain pen animation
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

When `VITE_PRESCRIPTION_VIDEO_URL` is unset, `HeroTransformation` renders the interactive scroll-scrubbed 3D fountain pen and paper-to-card sequence.

## 3D Model Credits & Attribution

- **"Paper Tablet"** (`public/models/paper-tablet.glb`) by **NameSsis** ([Sketchfab profile](https://sketchfab.com/NameSsis)) — Source: [Paper Tablet on Sketchfab](https://sketchfab.com/3d-models/paper-tablet-f2b7978367164eb38167dd4832978288) — License: **CC-BY-4.0** ([Creative Commons Attribution 4.0 International](http://creativecommons.org/licenses/by/4.0/))
- **"Luxury Pen"** (`public/models/fountain-pen.glb`) by **dylanheyes** ([Sketchfab profile](https://sketchfab.com/dylanheyes)) — Source: [Luxury Pen on Sketchfab](https://sketchfab.com/3d-models/luxury-pen-11c3a825d8cd4c16ab2edc3f5613fd84) — License: **CC-BY-4.0** ([Creative Commons Attribution 4.0 International](http://creativecommons.org/licenses/by/4.0/))
