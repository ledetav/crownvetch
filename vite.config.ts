import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteGameAssetsPlugin } from './scripts/viteGameAssetsPlugin'

/**
 * Определяет базовый путь сборки в зависимости от целевой площадки деплоя.
 * Локальный запуск и деплой на Vercel используют корень `/`, а сборка для GitHub Pages — `/crownvetch/`.
 */
function resolveBasePath(): string {
  // Флаг GITHUB_PAGES задаётся workflow GitHub Actions при публикации на GitHub Pages
  if (process.env.GITHUB_PAGES === 'true') {
    return '/crownvetch/';
  }

  return '/';
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), viteGameAssetsPlugin()],
  base: resolveBasePath(),
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
})
