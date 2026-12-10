/**
 * Configurable source for the scroll-controlled Google Flow prescription video.
 *
 * When your generated Flow video is ready, place it in `public/` and configure
 * `VITE_PRESCRIPTION_VIDEO_URL` (for example in `.env.local`).
 * Keeping this `null` by default ensures no missing-file requests occur while
 * the polished interactive scroll-driven paper-to-card fallback runs.
 */
export const PRESCRIPTION_VIDEO_URL =
  import.meta.env.VITE_PRESCRIPTION_VIDEO_URL?.trim() || null;
