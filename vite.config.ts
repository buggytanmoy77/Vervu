import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { signalingPlugin } from './src/server/signalingPlugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), signalingPlugin()],
  server: {
    port: 3000,
    host: true,
    allowedHosts: true
  }
})

