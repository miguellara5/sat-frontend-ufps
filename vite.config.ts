import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api/auth':     { target: 'http://localhost:8080', changeOrigin: true },
      '/api/alertas':  { target: 'http://localhost:8085', changeOrigin: true },
      '/api/bitacora': { target: 'http://localhost:8083', changeOrigin: true },
      '/api/student':  { target: 'http://localhost:8082', changeOrigin: true },
      '/api/sia':      { target: 'http://localhost:8081', changeOrigin: true },
    },
  },
})
