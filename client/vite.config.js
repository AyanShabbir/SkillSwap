import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy API requests to the backend during dev so we don't need CORS workarounds
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});