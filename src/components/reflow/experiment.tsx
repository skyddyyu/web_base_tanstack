import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { measureGrowth, restoreBars, variants, type Results, type Variant } from '@/lib/reflow-lab'
import { ResultsTable } from './results-table'

export function ReflowExperiment() {
  const [count, setCount] = useState(500)
  const [results, setResults] = useState<Results>({})
  const [lastRun, setLastRun] = useState<Variant | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // 初始宽度只由序号决定。实验只写内联 width，移除它即可回到 CSS 初值。
  const bars = useMemo(() => Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className="h-1.5 w-(--initial) rounded-sm bg-[linear-gradient(to_right,#0f766e_var(--initial),#5eead4_var(--initial))]"
      style={{ '--initial': `${32 + (index * 37) % 81}px` } as CSSProperties}
    />
  )), [count])

  function run(variant: Variant) {
    const container = containerRef.current
    if (!container) return

    const elements = restoreBars(container)
    // 在计时区间外同步完成重置产生的样式计算和布局。
    void container.offsetHeight
    const duration = measureGrowth(elements, variant)
    setResults((previous) => ({ ...previous, [variant]: duration }))
    setLastRun(variant)
  }

  function reset() {
    if (containerRef.current) restoreBars(containerRef.current)
    setResults({})
    setLastRun(null)
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          元素数量
          <select
            className="h-10 rounded-lg border bg-background px-3 tabular-nums"
            value={count}
            onChange={(event) => {
              reset()
              setCount(Number(event.target.value))
            }}
          >
            {[100, 500, 1000, 2000].map((size) => <option key={size}>{size}</option>)}
          </select>
        </label>
        {variants.map(({ id, label }) => (
          <Button
            key={id}
            variant={id === 'interleaved' ? 'outline' : 'default'}
            className="h-10 px-4"
            onClick={() => run(id)}
          >
            运行{label}
          </Button>
        ))}
        <Button variant="ghost" className="h-10 px-4" onClick={reset}>重置实验</Button>
      </div>

      <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
        <p role="status">
          {lastRun
            ? `${variants.find(({ id }) => id === lastRun)?.label}已完成 · ${count} 根条形各加宽 10px`
            : '每次运行前自动恢复初始宽度。元素越多，未优化版可能阻塞页面越久。'}
        </p>
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-[#0f766e]" />原宽
          <span className="ml-2 size-2.5 rounded-sm bg-[#5eead4]" />新增 10px
        </div>
      </div>
      <div
        ref={containerRef}
        role="region"
        aria-label={`条形实验区，共 ${count} 根，可滚动查看`}
        tabIndex={0}
        className="mt-3 grid h-56 grid-cols-[repeat(auto-fill,minmax(128px,1fr))] content-start gap-y-1.5 overflow-auto rounded-xl border bg-muted/40 p-4"
      >
        {bars}
      </div>

      <ResultsTable count={count} results={results} />
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        只计同步读写及其触发的布局，不含重置、后续布局和绘制。优化版可能把布局推迟到 JavaScript 执行结束后，表中耗时不代表整帧耗时。
      </p>
    </>
  )
}
