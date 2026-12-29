import { existsSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// LinkedIn exige une adresse complète pour l'image de partage : Vercel fournit le domaine.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
const origin = host ? `https://${host}` : ''

export default defineConfig({
  define: { __HAS_CV__: JSON.stringify(existsSync('public/cv-yaniss-augot.pdf')) },
  plugins: [react(), { name: 'origine', transformIndexHtml: (html) => html.replaceAll('%ORIGINE%', origin) }],
})
