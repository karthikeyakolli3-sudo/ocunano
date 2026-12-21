import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/ocunano/',
  server: {
    port: 5173,
    host: true
  }
})
