import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gatewayUrl = env.VITE_API_BASE_URL || 'http://localhost:8090'
  // VITE_AXIOS_BASE_URL debe estar vacío en desarrollo para que las peticiones
  // pasen por el proxy de Vite y se eviten errores de CORS

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      port: 3000,
      proxy: {
        // Redirige /api/* al gateway durante desarrollo
        '/api': {
          target: gatewayUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
