import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' : 어떤 저장소 경로(*.github.io/<repo>/)에 올려도 에셋 경로가 깨지지 않는다.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
