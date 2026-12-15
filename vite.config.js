import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite runs the dev server and builds the production bundle.
// The Tailwind plugin scans our source files and generates only the CSS classes we actually use.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
