import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite' // 匯入 v4 的 Vite 專用外掛

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 直接將外掛加入到 plugins 陣列
  ],

  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: [
      'test.hatarinlab.com'
    ]
  }
})
