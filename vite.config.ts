import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 纯静态站点,无需 base 配置即可部署到 Vercel / Cloudflare Pages
export default defineConfig({
  plugins: [react()],
});
