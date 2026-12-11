import { createFileRoute } from '@tanstack/react-router'
import { siteName } from '@/lib/catalog'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { scriptDiscoveryDelay } from '@/lib/preconnect-lab'
import { preloadVariants, scriptTagMark } from '@/lib/preload-lab'
import { scriptParsingMarks } from '@/lib/script-parsing-lab'

export const Route = createFileRoute('/preload')({
  head: () => ({ meta: [{ title: `preload 与 preconnect · ${siteName}` }] }),
  component: PreloadPage,
})

type Variant = (typeof preloadVariants)[number]
type Run = { id: number; variant: Variant; status: 'loading' | 'finished' | 'failed' }

const phases = [
  { id: 'request', label: '发出脚本请求' },
  { id: 'tag', label: '解析到脚本标签前' },
  { id: 'end', label: '脚本响应完成' },
  { id: 'execution', label: '脚本执行' },
] as const

type Sample = {
  scriptUrl: string
  initiator: string
  times: Record<(typeof phases)[number]['id'], number>
}

type Samples = Partial<Record<Variant['hint'], Sample>>

function readSample(frame: HTMLIFrameElement): Sample | null {
  const script = frame.contentDocument?.querySelector<HTMLScriptElement>('#lab-plugin')
  if (!script) return null

  const timing = frame.contentWindow?.performance
  const resources = timing?.getEntriesByName(script.src, 'resource') as PerformanceResourceTiming[] | undefined
  const resource = resources?.find((entry) => entry.requestStart > 0)
  const tag = timing?.getEntriesByName(scriptTagMark, 'mark')[0]
  const execution = timing?.getEntriesByName(scriptParsingMarks.plugin, 'mark')[0]
  if (!resource || !tag || !execution) return null

  return {
    scriptUrl: script.src,
    initiator: resource.initiatorType,
    times: {
      request: resource.requestStart,
      tag: tag.startTime,
      end: resource.responseEnd,
      execution: execution.startTime,
    },
  }
}

function PreloadPage() {
  const [run, setRun] = useState<Run | null>(null)
  const [samples, setSamples] = useState<Samples>({})
  const scriptUrl = samples.preload?.scriptUrl ?? samples.preconnect?.scriptUrl

  function recordRun(frame: HTMLIFrameElement, activeRun: Run) {
    const sample = readSample(frame)
    setRun({ ...activeRun, status: sample ? 'finished' : 'failed' })
    if (sample) setSamples((previous) => ({ ...previous, [activeRun.variant.hint]: sample }))
  }

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">preload 与 preconnect</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        两版请求同一个独立源上的 <code>plugin.js</code>，脚本标签都在 HTML 首段发出约 {scriptDiscoveryDelay} 毫秒后送达。首段中，<code>preconnect</code> 提示浏览器提前建连，<code>preload</code> 提示浏览器立即请求这个脚本。
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {preloadVariants.map((variant) => (
          <Button
            key={variant.hint}
            variant={variant.hint === 'preconnect' ? 'outline' : 'default'}
            className="h-10 px-4"
            disabled={run?.status === 'loading'}
            onClick={() => setRun((previous) => ({ id: (previous?.id ?? 0) + 1, variant, status: 'loading' }))}
          >
            运行 {variant.hint}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm leading-5 text-muted-foreground">
        {run?.status === 'loading' && `${run.variant.hint} · 正在加载`}
        {run?.status === 'finished' && `${run.variant.hint} · 已完成`}
        {run?.status === 'failed' && '未读到完整计时。请在本机 Chrome 中使用 Vite 开发服务或生产预览重试。'}
      </p>

      <div className="mt-3 h-28 overflow-hidden rounded-xl border bg-muted/40">
        {run ? (
          <iframe
            key={run.id}
            src={run.variant.path}
            title={`${run.variant.hint} 实验文档`}
            className="size-full"
            onLoad={(event) => recordRun(event.currentTarget, run)}
          />
        ) : (
          <p className="p-5 text-sm text-muted-foreground">依次运行两版，对比脚本请求在各自文档中的起点。</p>
        )}
      </div>

      {scriptUrl && <RequestTimeline samples={samples} />}

      <div className="mt-6 overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <caption className="px-4 pt-4 pb-2 text-left font-medium">距各自文档导航开始的时间（ms）</caption>
          <thead className="border-b bg-muted/40 text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2 font-medium">事件</th>
              {preloadVariants.map(({ hint }) => (
                <th key={hint} scope="col" className="px-4 py-2 font-medium">{hint}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {phases.map(({ id, label }) => (
              <tr key={id} className={id === 'request' ? 'border-b bg-teal-50 text-teal-950' : 'border-b'}>
                <th scope="row" className="px-4 py-2 font-medium">{label}</th>
                {preloadVariants.map(({ hint }) => (
                  <td key={hint} className="px-4 py-2 font-mono tabular-nums">
                    {samples[hint]?.times[id].toFixed(1) ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className="px-4 py-2 font-medium">发起类型</th>
              {preloadVariants.map(({ hint }) => (
                <td key={hint} className="px-4 py-2 font-mono">{samples[hint]?.initiator ?? '—'}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      {scriptUrl && <p className="mt-3 text-sm text-muted-foreground">共用脚本 URL <code className="break-all">{scriptUrl}</code></p>}

      <section className="mt-8" aria-labelledby="inspect-preload">
        <h2 id="inspect-preload" className="text-lg font-semibold">在 Chrome Network 中比较</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>打开 DevTools 的 Network 面板，清空记录后运行 <code>preconnect</code> 版。比较 <code>preconnect.html</code> 和 <code>plugin.js</code> 两条请求在 Waterfall 中的起点。</li>
          <li>再次清空记录并运行 <code>preload</code> 版。<code>plugin.js</code> 的起点会移到 <code>preload.html</code> 首段到达附近，早于后续的脚本标签。</li>
          <li>点开 <code>plugin.js</code> 查看 Initiator。<code>preload</code> 版由 <code>&lt;link rel="preload" as="script"&gt;</code> 发起请求，后续的 <code>&lt;script&gt;</code> 消费这次下载并执行脚本。</li>
        </ol>
      </section>
    </>
  )
}

function RequestTimeline({ samples }: { samples: Samples }) {
  const max = Math.max(1, ...Object.values(samples).map(({ times }) => Math.max(times.end, times.tag)))

  return (
    <figure className="mt-6 rounded-xl border p-4">
      <figcaption className="text-sm text-muted-foreground">
        色条表示从发出请求到响应完成，竖线表示解析到脚本标签前的时刻。
      </figcaption>
      <div className="mt-3 space-y-3" aria-hidden="true">
        {preloadVariants.map(({ hint }) => {
          const times = samples[hint]?.times
          return (
            <div key={hint} className="grid grid-cols-[6rem_1fr] items-center gap-2">
              <span className="text-sm font-medium">{hint}</span>
              <div className="relative h-4 rounded bg-muted">
                {times && (
                  <>
                    <div
                      className="absolute inset-y-0 rounded bg-teal-700"
                      style={{
                        left: `${times.request / max * 100}%`,
                        width: `${(times.end - times.request) / max * 100}%`,
                      }}
                    />
                    <div
                      className="absolute -inset-y-1 w-0.5 bg-amber-600"
                      style={{ left: `${times.tag / max * 100}%` }}
                    />
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </figure>
  )
}
