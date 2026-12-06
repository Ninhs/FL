import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // strictPort: backend CORS chỉ cho phép 5173, nên báo lỗi thay vì tự đổi cổng
  server: { port: 5173, strictPort: true },
})
