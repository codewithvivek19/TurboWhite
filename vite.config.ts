import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Serves api/demo.js during development the way the host does in production. */
const api = (): Plugin => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/demo', async (req, res) => {
      let raw = ''
      for await (const c of req) raw += c
      const { default: handler } = await server.ssrLoadModule('/api/demo.js')
      const out = { status(n: number) { res.statusCode = n; return out }, json(v: unknown) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(v)) } }
      let body = {}
      try { body = JSON.parse(raw) } catch { /* answered as missing fields */ }
      await handler({ method: req.method, body }, out)
    })
  },
})
export default defineConfig({ plugins: [react(), api()], server: { port: 5173 } })
