import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: [
        '**/monolithstudio.com-assets/**',
        '**/assets/**',
        '**/*.glb',
        '**/*.gltf',
        '**/*.mp4',
        '**/*.mp3',
      ],
    },
  },
});
