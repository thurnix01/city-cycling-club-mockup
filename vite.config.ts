import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project site: https://thurnix01.github.io/city-cycling-club-mockup/
export default defineConfig({
  plugins: [react()],
  base: '/city-cycling-club-mockup/',
})
