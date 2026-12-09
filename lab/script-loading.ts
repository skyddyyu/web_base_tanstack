import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { registerResourceHintsLabs } from './resource-hints.ts'
import { registerScriptParsingLab } from './script-parsing.ts'
import { startScriptServer } from './script-server.ts'

export function scriptLoadingLabs(): Plugin {
  async function configure(vite: ViteDevServer | PreviewServer) {
    if (!vite.httpServer) return

    const { server, origin } = await startScriptServer()
    vite.httpServer.once('close', () => server.close())
    registerScriptParsingLab(vite.middlewares, origin)
    registerResourceHintsLabs(vite, origin)
  }

  return {
    name: 'script-loading-labs',
    configureServer: configure,
    configurePreviewServer: configure,
  }
}
