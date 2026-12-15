import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite runs the dev server and builds the production bundle.
// The Tailwind plugin scans our source files and generates only the CSS classes we actually use.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), tailwindcss()],
  // GitHub Pages serves this repo from https://retail-roulette.github.io/trial-website/,
  // so built files must load from /trial-website/… instead of the domain root.
  // "npm run preview" uses the same path so it matches the live site exactly.
  // The local dev server keeps using "/" so http://localhost:5173/ still works.
  base: command === 'build' || isPreview ? '/trial-website/' : '/',
}));
