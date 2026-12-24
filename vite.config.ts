import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 项目页地址是 https://<用户名>.github.io/<仓库名>/，资源要带这个前缀
  base: '/HerbManagement/',
  plugins: [react()],
})
