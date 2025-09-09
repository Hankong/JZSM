import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: "http://192.168.3.26:8080",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/scatter-plot': {
          target: 'http://192.168.3.25:8080',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/scatter-plot/, '')
        }
    }
  }
})
