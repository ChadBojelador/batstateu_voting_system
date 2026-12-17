import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built files also work from a sub-folder (GitHub Pages, Vercel preview).
export default defineConfig({
  plugins: [react()],
  base: './',
});
