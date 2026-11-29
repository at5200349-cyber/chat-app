import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The proxy sends /api and /socket.io calls to the backend (port 8000),
// so the login cookie works and no CORS setup is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
      '/socket.io': {
        target: 'http://localhost:8000',
        ws: true,
      },
    },
  },
})
