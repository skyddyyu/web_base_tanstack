import type { Server, ServerResponse } from 'node:http'
import type { PreviewServer, ViteDevServer } from 'vite'
import { preconnectVariants, scriptDiscoveryDelay } from '../src/lib/preconnect-lab.ts'
import { preloadVariants, scriptTagMark } from '../src/lib/preload-lab.ts'
import { startScriptServer } from './script-server.ts'

export function registerResourceHintsLabs(vite: ViteDevServer | PreviewServer, sharedOrigin: string) {
  const activeServers = new Set<Server>()
  vite.httpServer?.once('close', () => {
    for (const server of activeServers) closeScriptServer(server)
  })

  vite.middlewares.use((request, response, next) => {
    if (request.method !== 'GET') return next()

    const path = request.url?.split('?')[0]
    const shared = preloadVariants.find((variant) => variant.path === path)
    if (shared) {
      writeDocument(response, sharedOrigin, shared.hint, `${shared.hint} · 脚本请求对比`)
      return
    }

    const isolated = preconnectVariants.find((variant) => variant.path === path)
    if (!isolated) return next()

    void serveIsolatedDocument(response, isolated, activeServers).catch(next)
  })
}

function closeScriptServer(server: Server) {
  server.close()
  server.closeAllConnections()
}

async function serveIsolatedDocument(
  response: ServerResponse,
  variant: (typeof preconnectVariants)[number],
  activeServers: Set<Server>,
) {
  const { server, origin } = await startScriptServer()
  if (response.destroyed) {
    closeScriptServer(server)
    return
  }

  activeServers.add(server)
  const expiration = setTimeout(() => closeScriptServer(server), 30_000)
  expiration.unref()
  server.once('close', () => {
    clearTimeout(expiration)
    activeServers.delete(server)
  })

  response.once('close', () => {
    if (!response.writableFinished) closeScriptServer(server)
  })
  writeDocument(response, origin, variant.id === 'warm' ? 'preconnect' : null, `${variant.label} · 连接预热实验`)
}

function writeDocument(response: ServerResponse, origin: string, hint: 'preconnect' | 'preload' | null, title: string) {
  const scriptUrl = `${origin}/plugin.js`
  const links = {
    preconnect: `<link rel="preconnect" href="${origin}">`,
    preload: `<link rel="preload" as="script" href="${scriptUrl}">`,
  }

  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store, no-transform',
  })
  response.write(`<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    ${hint ? links[hint] : ''}
    <link rel="icon" href="data:,">
  </head>
  <body style="margin:0;padding:20px;color:#134e4a;background:#f0fdfa;font:15px/1.5 system-ui,sans-serif">
    <p style="margin:0">脚本源为 ${origin}。HTML 首段已到达。</p>
`)

  // Send the script tag later so the preload scanner cannot discover it in the first chunk.
  const timer = setTimeout(() => {
    response.end(`    <script>performance.mark(${JSON.stringify(scriptTagMark)});</script>
    <script id="lab-plugin" src="${scriptUrl}" async></script>
    <p style="margin:6px 0 0">插件脚本标签已到达。</p>
  </body>
</html>`)
  }, scriptDiscoveryDelay)
  response.once('close', () => clearTimeout(timer))
}
