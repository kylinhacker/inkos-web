import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const frontendPort = parseInt(process.env.VITE_FRONTEND_PORT || '3000');
const backendPort = parseInt(process.env.VITE_BACKEND_PORT || '8081');

export default defineConfig({
  plugins: [react()],
  server: {
    port: frontendPort,
    proxy: {
      '/api': {
        target: `http://localhost:${backendPort}`,
        changeOrigin: true,
      },
    },
  },
});
