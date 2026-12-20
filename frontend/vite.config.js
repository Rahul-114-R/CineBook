import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        // expose credentials so session cookies flow through the proxy
        // (cookies are set by the backend /api responses)
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
  },
});