import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 5174 pour ne pas entrer en conflit avec le client de ndi-2026 (5173).
export default defineConfig({
  plugins: [react()],
  server: { port: 5174 },
  build: { chunkSizeWarningLimit: 1500 }, // three.js pèse ~1 Mo, c'est normal
});
