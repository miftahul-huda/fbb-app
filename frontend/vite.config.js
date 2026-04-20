// /Users/mhuda/Works/Projects/Telkomsel/fbb-app/frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,      // Kunci di port 5173
    strictPort: true, // Berhenti jika port 5173 dipakai, jangan pindah ke 5174
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
