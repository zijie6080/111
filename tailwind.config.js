/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 小红书品牌红,作点缀使用(不铺满)
        xhs: {
          DEFAULT: '#ff2442',
          soft: '#ff5c72',
          bg: '#fff1f3', // 极浅红背景,用于命中高亮底色
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'Segoe UI',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
