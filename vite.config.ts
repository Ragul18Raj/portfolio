import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work on GitHub Pages project sites
// (https://<user>.github.io/<repo>/) as well as on a custom domain.
export default defineConfig({
  plugins: [react()],
  base: './',
});
