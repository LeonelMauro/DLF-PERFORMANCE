import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    watch: {
      usePolling: true, // Activa el modo de polling
      ignored: ['**/node_modules/**', '**/dist/**'], // Ignora carpetas innecesarias
    },
  },
})
