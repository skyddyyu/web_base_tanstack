import { once } from 'node:events'
import { createServer } from 'node:http'
import type { Socket } from 'node:net'
import { scriptParsingMarks } from '../src/lib/script-parsing-lab.ts'

const scripts = {
  '/runtime.js': { delay: 2000, mark: scriptParsingMarks.runtime },
  '/plugin.js': { delay: 4000, mark: scriptParsingMarks.plugin },
} as const

export async function startScriptServer() {
  const connectedAt = new WeakMap<Socket, number>()
  const server = createServer((request, response) => {
    const path = request.url
    if (request.method !== 'GET' || (path !== '/runtime.js' && path !== '/plugin.js')) {
      response.writeHead(404).end()
      return
    }

    const requestTime = performance.now()
    const socketAge = requestTime - (connectedAt.get(request.socket) ?? requestTime)
    const { delay, mark } = scripts[path]
    const timer = setTimeout(() => {
      response.writeHead(200, {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Cache-Control': 'no-store',
        'Timing-Allow-Origin': '*',
        'Server-Timing': `socket-age;dur=${socketAge.toFixed(2)}`,
      })
      response.end(`performance.mark(${JSON.stringify(mark)});\n`)
    }, delay)
    response.once('close', () => clearTimeout(timer))
  })

  server.on('connection', (socket) => connectedAt.set(socket, performance.now()))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing script lab port')

  server.unref()
  return { server, origin: `http://127.0.0.1:${address.port}` }
}
