import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

import { vercelApiDevPlugin } from './server/dev/vite-api-plugin.js'

export default defineConfig(({ mode }) => {
  // Las funciones de /api leen process.env (igual que en Vercel).
  // En local cargamos .env para que el entorno sea idéntico.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [vue(), tailwindcss(), vercelApiDevPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
      },
    },
  }
})
