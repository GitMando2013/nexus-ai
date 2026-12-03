import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths also work when the demo is published under a GitHub
// Pages project URL such as username.github.io/nexus-ai/.
export default defineConfig({
  plugins: [react()],
  base: './',
});
