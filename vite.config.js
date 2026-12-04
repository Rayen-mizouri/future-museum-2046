import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const cacheHashedAssets = {
  name: 'cache-hashed-preview-assets',
  configurePreviewServer(server) {
    server.middlewares.use((request, response, next) => {
      if (/^\/assets\/[^/?]+-[\w-]{8}\.[a-z0-9]+(?:\?|$)/i.test(request.url ?? '')) {
        response.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      }
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cacheHashedAssets],
  build: { manifest: true },
})
