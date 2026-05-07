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
      // Todo el tráfico /api/* va al gateway, que enruta internamente a cada servicio.
      // Frontend → Gateway(:8090) → [auth|alerts|student|followup|sia]-service
      '/api': { target: 'http://localhost:8090', changeOrigin: true },
    },
  },
})
