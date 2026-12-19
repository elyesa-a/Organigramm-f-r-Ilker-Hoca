import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` erlaubt das Hosting unter beliebigem Pfad (z. B. GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
});
