import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 저장소 이름(mini_sns)을 base 경로로 사용
export default defineConfig({
  plugins: [react()],
  base: '/mini_sns/',
})
