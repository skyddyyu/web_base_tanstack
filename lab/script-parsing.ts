import type { Connect } from 'vite'
import { scriptParsingMarks, scriptParsingVariants } from '../src/lib/script-parsing-lab.ts'

export function registerScriptParsingLab(middlewares: Connect.Server, origin: string) {
  middlewares.use((request, response, next) => {
    const path = request.url?.split('?')[0]
    const variant = scriptParsingVariants.find((candidate) => candidate.path === path)
    if (request.method !== 'GET' || !variant) return next()

    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    response.end(renderDocument(origin, variant.id === 'optimized'))
  })
}

function renderDocument(origin: string, optimized: boolean) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>脚本加载实验 · ${optimized ? '优化版' : '原始版'}</title>
    <style>
      body { margin: 0; padding: 24px; background: #f0fdfa; color: #134e4a; font: 15px/1.6 system-ui, sans-serif; }
      h1 { margin: 0 0 8px; font-size: 24px; line-height: 1.2; }
      p { margin: 0; }
    </style>
    <script id="lab-runtime" src="${origin}/runtime.js"${optimized ? ' defer' : ''}></script>
    <script src="${origin}/plugin.js"${optimized ? ' async' : ''}></script>
  </head>
  <body>
    <main>
      <h1>正文已解析</h1>
      <p>这段 HTML 位于两个脚本标签之后。</p>
    </main>
    <script>performance.mark(${JSON.stringify(scriptParsingMarks.html)});</script>
  </body>
</html>`
}
