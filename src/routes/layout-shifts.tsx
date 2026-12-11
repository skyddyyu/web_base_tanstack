import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { siteName } from '@/lib/catalog'

export const Route = createFileRoute('/layout-shifts')({
  head: () => ({ meta: [{ title: `布局偏移 · ${siteName}` }] }),
  component: LayoutShiftsPage,
})

const variants = [
  { id: 'baseline', label: '原始版', description: '公告到达时才占据空间。' },
  { id: 'reserved', label: '优化版', description: '从首帧起就为公告预留等高空间。' },
] as const

type Variant = (typeof variants)[number]['id']

// Chrome 会排除用户输入后 500ms 内的偏移（hadRecentInput）
// const delayMs = 300
const delayMs = 1200

function LayoutShiftsPage() {
  const [run, setRun] = useState<{ variant: Variant } | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [results, setResults] = useState<Partial<Record<Variant, number>>>({})
  const articleRef = useRef<HTMLElement>(null)
  const initialTop = useRef(0)

  useEffect(() => {
    if (!run || !articleRef.current) return

    initialTop.current = articleRef.current.offsetTop
    const timer = window.setTimeout(() => setLoaded(true), delayMs)
    return () => window.clearTimeout(timer)
  }, [run])

  useEffect(() => {
    if (!run || !loaded || !articleRef.current) return

    const displacement = Math.abs(articleRef.current.offsetTop - initialTop.current)
    setResults((previous) => ({ ...previous, [run.variant]: displacement }))
  }, [run, loaded])

  function startExperiment(variant: Variant) {
    setLoaded(false)
    setRun({ variant })
  }

  const activeVariant = variants.find((variant) => variant.id === run?.variant)
  const showSlot = loaded || run?.variant === 'reserved'

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
        布局偏移（Layout Shifts）
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        两种版本都在 1.2 秒后插入同一条公告。观察下方卡片的位置，再对比每次运行测得的位移。
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {variants.map(({ id, label }) => (
          <Button
            key={id}
            variant={id === 'baseline' ? 'outline' : 'default'}
            className="h-10 px-4"
            onClick={() => startExperiment(id)}
          >
            运行{label}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm leading-5 text-muted-foreground">
        {activeVariant && (loaded ? `${activeVariant.label}已完成` : `${activeVariant.label} · 等待公告加载`)}
      </p>

      <div className="relative mt-3 min-h-64 rounded-xl border bg-muted/40 p-4 [overflow-anchor:none]">
        {showSlot && (
          <div className="mb-3 flex h-24 flex-col justify-center rounded-lg border border-teal-300 bg-teal-50 px-4 text-sm text-teal-950">
            {loaded ? (
              <>
                <p className="font-semibold">周末路线已更新</p>
                <p className="mt-1 leading-5">新增三条城市步行路线。</p>
              </>
            ) : (
              <div className="space-y-2 opacity-70" aria-hidden="true">
                <div className="h-3 w-28 rounded bg-teal-200" />
                <div className="h-3 w-40 max-w-full rounded bg-teal-200" />
              </div>
            )}
          </div>
        )}
        <article ref={articleRef} className="rounded-lg border bg-card p-4 text-card-foreground">
          <h2 className="font-semibold">城市步行指南</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            从街区公园出发，沿河走到旧码头。
          </p>
        </article>
      </div>

      <dl aria-label="卡片垂直位移" className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {variants.map(({ id, label, description }) => (
          <div key={id} className="rounded-lg border p-4">
            <dt className="text-sm font-medium">{label} · 卡片位移</dt>
            <dd className="mt-1 font-mono text-2xl tabular-nums">
              {results[id] === undefined ? '待运行' : `${results[id]} px`}
            </dd>
            <dd className="mt-1 text-sm text-muted-foreground">{description}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8" aria-labelledby="inspect-layout-shifts">
        <h2 id="inspect-layout-shifts" className="text-lg font-semibold">在 Chrome 中观察</h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>打开 DevTools 的 Performance 面板并开始录制，保持演示卡片在视口内。</li>
          <li>运行原始版，等待公告出现后停止录制。在 Layout shifts 轨道上选中紫色菱形，查看偏移分数和受影响的元素。</li>
          <li>用同样的视口大小重新录制优化版，观察公告出现时的轨道变化。</li>
        </ol>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          像素值表示卡片上下移动了多远。累积布局偏移（CLS）是无单位的分数，取决于受影响区域、移动距离和连续偏移的分组。
        </p>
      </section>
    </>
  )
}
