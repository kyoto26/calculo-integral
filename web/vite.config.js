import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' para que los assets funcionen desde cualquier subruta de GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
