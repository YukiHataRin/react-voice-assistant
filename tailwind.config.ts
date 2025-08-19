import type { Config } from 'tailwindcss'

export default {
  // 這裡只留下 content，告訴 Tailwind 要掃描哪些檔案
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // theme 和 plugins 區塊可以留空，因為我們將在 CSS 中定義它們
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config
