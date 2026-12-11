import { Link, createFileRoute } from '@tanstack/react-router'
import { siteName } from '@/lib/catalog'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { scriptParsingMarks, scriptParsingVariants } from '@/lib/script-parsing-lab'

export const Route = createFileRoute('/script-parsing')({
  head: () => ({ meta: [{ title: `脚本阻塞 HTML 解析 · ${siteName}` }] }),
  component: ScriptParsingPage,
})

type Variant = (typeof scriptParsingVariants)[number]

const testEvents = [
  { id: 'html', label: '解析到正文末尾' },
  { id: 'runtime', label: 'Runtime 执行' },
  { id: 'plugin', label: '插件执行' },
  { id: 'domReady', label: 'DOMContentLoaded' },
  { id: 'load', label: 'load' },
] as const

type Measurement = {
  scriptOrigin: string
  times: Record<(typeof testEvents)[number]['id'], number>
}

function measureDocument(frame: HTMLIFrameElement): Measurement | null {
  const script = frame.contentDocument?.querySelector<HTMLScriptElement>('#lab-runtime')
  if (!script) return null

  const timing = frame.contentWindow?.performance
  const navigation = timing?.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const html = timing?.getEntriesByName(scriptParsingMarks.html, 'mark')[0]
  const runtime = timing?.getEntriesByName(scriptParsingMarks.runtime, 'mark')[0]
  const plugin = timing?.getEntriesByName(scriptParsingMarks.plugin, 'mark')[0]

  if (!navigation || !html || !runtime || !plugin) return null

  return {
    scriptOrigin: new URL(script.src).origin,
    times: {
      html: html.startTime,
      runtime: runtime.startTime,
      plugin: plugin.startTime,
      domReady: navigation.domContentLoadedEventStart,
      load: navigation.loadEventStart,
    },
  }
}

function ScriptParsingPage() {
  const [run, setRun] = useState<{ id: number; variant: Variant } | null>(null)
  const [status, setStatus] = useState('')
  const [results, setResults] = useState<Partial<Record<Variant['id'], Measurement>>>({})
  const scriptOrigin = results.optimized?.scriptOrigin ?? results.blocking?.scriptOrigin

  function startRun(variant: Variant) {
    setStatus(`${variant.label} · 正在加载`)
    setRun((previous) => ({ id: (previous?.id ?? 0) + 1, variant }))
  }

  function recordRun(frame: HTMLIFrameElement, variant: Variant) {
    const measurement = measureDocument(frame)
    if (!measurement) {
      setStatus('未取得完整测量数据，请使用本机的 Vite 开发服务或生产预览重试。')
      return
    }

    setResults((previous) => ({ ...previous, [variant.id]: measurement }))
    setStatus(`${variant.label}已完成`)
  }

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">脚本阻塞 HTML 解析</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        两版 HTML 都在正文前请求 Runtime 和插件。脚本由独立源提供，分别模拟 700 和 1400 毫秒的响应延迟。
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {scriptParsingVariants.map((variant) => (
          <Button
            key={variant.id}
            variant={variant.id === 'blocking' ? 'outline' : 'default'}
            className="h-10 px-4"
            onClick={() => startRun(variant)}
          >
            运行{variant.label}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm leading-5 text-muted-foreground">{status}</p>

      <div className="mt-3 h-36 overflow-hidden rounded-xl border bg-muted/40">
        {run ? (
          <iframe
            key={run.id}
            src={run.variant.path}
            title={`${run.variant.label} HTML 预览`}
            className="size-full"
            onLoad={(event) => recordRun(event.currentTarget, run.variant)}
          />
        ) : (
          <p className="p-6 text-sm text-muted-foreground">运行任一版本后，留意正文何时出现。</p>
        )}
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <caption className="px-4 pt-4 pb-2 text-left font-medium">
            距实验文档导航开始的时间（ms）
          </caption>
          <thead className="border-b bg-muted/40 text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">事件</th>
              <th scope="col" className="px-4 py-2 font-medium">原始版</th>
              <th scope="col" className="px-4 py-2 font-medium">优化版</th>
            </tr>
          </thead>
          <tbody>
            {testEvents.map(({ id, label }) => (
              <tr key={id} className="border-b last:border-b-0">
                <th scope="row" className="px-4 py-2 font-medium">{label}</th>
                {scriptParsingVariants.map((variant) => {
                  const time = results[variant.id]?.times[id]
                  return (
                    <td key={variant.id} className="px-4 py-2 font-mono tabular-nums">
                      {time === undefined ? '—' : Math.round(time)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {scriptOrigin && (
        <p className="mt-3 text-sm text-muted-foreground">本次脚本来源为 <code>{scriptOrigin}</code>。</p>
      )}

      <section className="mt-8" aria-labelledby="script-loading-behavior">
        <h2 id="script-loading-behavior" className="text-lg font-semibold">脚本何时执行</h2>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>原始版使用普通 <code>&lt;script src&gt;</code>，解析器等脚本执行完才继续构建 DOM。</li>
          <li><code>defer</code> 让 Runtime 在 HTML 解析完成后执行，<code>DOMContentLoaded</code> 会等待它。多个有顺序依赖的经典脚本可一起使用 <code>defer</code>。</li>
          <li><code>async</code> 适合这里的独立插件。下载可与解析并行，脚本就绪后尽快执行，执行时仍会占用主线程。</li>
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="inspect-script-loading">
        <h2 id="inspect-script-loading" className="text-lg font-semibold">在 Chrome 中观察</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          在独立标签页用 DevTools 的 Performance 面板录制刷新，比较主线程的 Parse HTML 与脚本执行顺序。再在 Network 面板核对两个脚本的 Request URL。浏览器可能提前并行请求普通脚本，正文仍会等待脚本执行。
        </p>
        <div className="mt-3 flex flex-wrap gap-4">
          {scriptParsingVariants.map((variant) => (
            <a
              key={variant.id}
              href={variant.path}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium underline underline-offset-4"
            >
              在新标签页打开{variant.label}
            </a>
          ))}
          <Link to="/preconnect" className="text-sm font-medium underline underline-offset-4">
            查看独立源的 preconnect 实验
          </Link>
        </div>
      </section>
    </>
  )
}
