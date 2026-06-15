import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // Forward API calls to the Express backend during development.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
