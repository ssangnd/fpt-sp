import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    protocol: 'wss',
    host: '0.0.0.0', // Cho phép truy cập từ bên ngoài (VPS)
    port: 8080, // Port cố định
    strictPort: true, // Bắt buộc dùng port này, không tự động tìm port khác
  },
})
