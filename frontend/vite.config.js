import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // the built website goes into the backend folder, Flask serves it from there
    outDir: '../backend/site',
    emptyOutDir: true,
  },
  server: {
    // React calls /api/products -> Flask removes "/api" and runs /products.
    // The browser only talks to one address, so the login cookie always works.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
})
