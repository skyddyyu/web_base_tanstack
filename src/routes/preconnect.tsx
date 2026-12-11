import { Link, createFileRoute } from '@tanstack/react-router'
import { siteName } from '@/lib/catalog'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { preconnectVariants, scriptDiscoveryDelay } from '@/lib/preconnect-lab'

export const Route = createFileRoute('/preconnect')({
  head: () => ({ meta: [{ title: `preconnect 对比 · ${siteName}` }] }),
  component: PreconnectPage,
})

type Variant = (typeof preconnectVariants)[number]

const phases = [
  { id: 'discovery', label: '脚本请求开始（距文档导航）', precision: 1 },
  { id: 'connection', label: '脚本请求内的连接耗时', precision: 2 },
  { id: 'waiting', label: '等待响应（TTFB）', precision: 1 },
  { id: 'socketAge', label: '连接建立到收到请求（服务端）', precision: 2 },
] as const

type Sample = {
  origin: string
  times: Record<(typeof phases)[number]['id'], number | undefined>
}

function readSample(frame: HTMLIFrameElement): Sample | null {
  const script = frame.contentDocument?.querySelector<HTMLScriptElement>('#lab-plugin')
  if (!script) return null

  const [entry] = frame.contentWindow?.performance.getEntriesByName(script.src, 'resource') ?? []
  const timing = entry as PerformanceResourceTiming | undefined
  if (!timing?.requestStart) return null

  return {
    origin: new URL(script.src).origin,
    times: {
      discovery: timing.startTime,
      connection: timing.connectEnd - timing.connectStart,
      waiting: timing.responseStart - timing.requestStart,
      socketAge: timing.serverTiming?.find(({ name }) => name === 'socket-age')?.duration,
    },
  }
}

function PreconnectPage() {
  const [run, setRun] = useState<{ id: number; variant: Variant } | null>(null)
  const [status, setStatus] = useState('')
  const [samples, setSamples] = useState<Partial<Record<Variant['id'], Sample>>>({})

  function startRun(variant: Variant) {
    setStatus(`${variant.label} · 正在加载`)
    setRun((previous) => ({ id: (previous?.id ?? 0) + 1, variant }))
  }

  function recordRun(frame: HTMLIFrameElement, variant: Variant) {
    const sample = readSample(frame)
    if (!sample) {
      setStatus('未读到脚本计时。请在本机 Chrome 中使用 Vite 开发服务或生产预览重试。')
      return
    }

    setSamples((previous) => ({ ...previous, [variant.id]: sample }))
    setStatus(`${variant.label} · 已完成`)
  }

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">preconnect 对比实验</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        两版都请求同一个模拟插件。HTML 首段到达约 {scriptDiscoveryDelay} 毫秒后才发出脚本标签，实验每次使用一个新的独立端口。有 preconnect 的版本在首段就提示 Chrome 建立连接。
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {preconnectVariants.map((variant) => (
          <Button
            key={variant.id}
            variant={variant.id === 'cold' ? 'outline' : 'default'}
            className="h-10 px-4"
            onClick={() => startRun(variant)}
          >
            运行{variant.label}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm leading-5 text-muted-foreground">{status}</p>

      <div className="mt-3 h-32 overflow-hidden rounded-xl border bg-muted/40">
        {run ? (
          <iframe
            key={run.id}
            src={run.variant.path}
            title={`${run.variant.label} 实验文档`}
            className="size-full"
            onLoad={(event) => recordRun(event.currentTarget, run.variant)}
          />
        ) : (
          <p className="p-5 text-sm text-muted-foreground">运行任一版本，观察两段 HTML 先后到达。</p>
        )}
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <caption className="px-4 pt-4 pb-2 text-left font-medium">plugin.js 请求计时（ms）</caption>
          <thead className="border-b bg-muted/40 text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">阶段</th>
              {preconnectVariants.map(({ id, label }) => (
                <th key={id} scope="col" className="px-4 py-2 font-medium">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {phases.map(({ id, label, precision }) => (
              <tr key={id} className="border-b">
                <th scope="row" className="px-4 py-2 font-medium">{label}</th>
                {preconnectVariants.map((variant) => (
                  <td key={variant.id} className="px-4 py-2 font-mono tabular-nums">
                    {samples[variant.id]?.times[id]?.toFixed(precision) ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="px-4 py-2 font-medium">脚本源</th>
              {preconnectVariants.map(({ id }) => (
                <td key={id} className="px-4 py-2 font-mono break-all">
                  {samples[id]?.origin ?? '—'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <section className="mt-8" aria-labelledby="inspect-preconnect">
        <h2 id="inspect-preconnect" className="text-lg font-semibold">在 Chrome Network 中比较</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>打开 DevTools 的 Network 面板，过滤 <code>plugin.js</code>，依次运行两版。</li>
          <li>点击各自的请求，查看 Timing。未预热的请求会在这里建立连接。复用预热连接时，<strong>Initial connection</strong> 通常会消失。</li>
          <li>比较 <strong>Waiting for server response</strong>。两版的脚本响应延迟相同。可在 Headers 中用 <code>Server-Timing: socket-age</code> 核对连接提前了多久。</li>
        </ol>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          本机使用 HTTP 和环回 IP，因此主要观察 TCP 连接复用。使用域名和 HTTPS 的独立源时，<code>preconnect</code> 还可以提前完成 DNS 查询和 TLS 握手。Chrome 会自行决定是否执行该提示。
        </p>
        <Link to="/preload" className="mt-3 inline-block text-sm font-medium underline underline-offset-4">
          对比 preconnect 和 preload 的脚本发起时间
        </Link>
      </section>
    </>
  )
}
