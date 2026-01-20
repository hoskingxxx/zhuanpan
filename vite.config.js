import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/zhuanpan/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser',
  }
})
