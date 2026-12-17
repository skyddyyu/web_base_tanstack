import { Check, Keyboard } from 'lucide-react'
import { useState } from 'react'

const slotMs = 10
const items = Array.from({ length: 8 }, (_, index) => index + 1)
const renderMs = items.length * slotMs
const commitEnd = renderMs + slotMs
const totalMs = commitEnd + slotMs

export function FiberExperiment() {
  const [arrival, setArrival] = useState(25)
  const duringCommit = arrival >= renderMs
  const concurrentStart = duringCommit ? commitEnd : Math.ceil(arrival / slotMs) * slotMs

  return (
    <section className="mt-8 rounded-xl border p-4 sm:p-6" aria-labelledby="fiber-experiment">
      <h2 id="fiber-experiment" className="text-lg font-semibold">列表还没算完，按键要等多久？</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        推荐列表正在刷新，你在搜索框里按下一个键。拖动滑块改变按键时机，观察从按键到主线程开始处理输入的时间。
      </p>

      <label className="mt-5 flex items-center gap-4 text-sm font-medium">
        按键时刻
        <input
          type="range"
          min={1}
          max={commitEnd - 1}
          value={arrival}
          aria-valuetext={`${arrival} 毫秒`}
          onChange={(event) => setArrival(event.target.valueAsNumber)}
          className="h-8 min-w-0 flex-1 cursor-pointer accent-teal-800"
        />
        <span className="w-14 text-right tabular-nums">{arrival} ms</span>
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-700">
        <span className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-teal-800" />列表计算</span>
        <span className="inline-flex items-center gap-2"><Check aria-hidden="true" className="size-4" />列表提交</span>
        <span className="inline-flex items-center gap-2"><Keyboard aria-hidden="true" className="size-4" />处理输入</span>
        <span className="inline-flex items-center gap-2"><span className="h-1.5 w-5 rounded-full bg-rose-600" />按键等待时间</span>
      </div>

      <Timeline arrival={arrival} start={commitEnd} concurrent={false} />
      <Timeline arrival={arrival} start={concurrentStart} concurrent />
      <div aria-hidden="true" className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>0 ms</span>
        <span>{totalMs} ms</span>
      </div>

      <p role="status" className="mt-4 rounded-lg bg-teal-50 p-4 text-sm leading-6 text-teal-950">
        {duringCommit
          ? `按键落在列表提交阶段。两种方式都要等到 ${commitEnd} ms 才能处理输入，等待时间都是 ${commitEnd - arrival} ms。`
          : `同步渲染要等列表提交完，按键需等待 ${commitEnd - arrival} ms。并发渲染在第 ${concurrentStart / slotMs} 项算完后让出主线程，按键只需等待 ${concurrentStart - arrival} ms。两版的总工作量相同。`}
      </p>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        教学模拟，非实测。假设每项计算、列表提交和输入处理各占 {slotMs} ms，并发版在每项结束时都给浏览器处理输入的机会，忽略调度和重算开销。实际 React 没有固定的逐项让出规则。
      </p>
    </section>
  )
}

function Timeline({ arrival, start, concurrent }: { arrival: number; start: number; concurrent: boolean }) {
  const wait = start - arrival

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-1 text-sm">
        <h3 className="font-medium">{concurrent ? '并发渲染（Fiber 分段计算）' : '同步渲染（一次算完）'}</h3>
        <span className="tabular-nums">等待 <strong>{wait} ms</strong></span>
      </div>
      <div
        aria-hidden="true"
        className="relative mt-5 grid h-11 text-sm font-medium [&>span]:mx-px"
        style={{ gridTemplateColumns: `repeat(${totalMs / slotMs}, 1fr)` }}
      >
        {concurrent ? items.map((item) => (
          <span key={item} className="grid place-items-center rounded-md bg-teal-800 text-white">{item}</span>
        )) : (
          <span className="grid place-items-center rounded-md bg-teal-800 text-white" style={{ gridColumn: `span ${items.length}` }}>
            连续计算 {renderMs} ms
          </span>
        )}
        <span className="grid place-items-center rounded-md bg-slate-200 text-slate-800">
          <Check className="size-4" />
        </span>
        {/* 先为输入占据对应的时间格，其余任务按顺序自动填充。 */}
        <span
          className="grid place-items-center rounded-md bg-amber-300 text-amber-950"
          style={{ gridRow: 1, gridColumn: start / slotMs + 1 }}
        >
          <Keyboard className="size-4" />
        </span>
        <div
          className="absolute -top-3 h-1.5 rounded-full bg-rose-600"
          style={{ left: `${(arrival / totalMs) * 100}%`, width: `${(wait / totalMs) * 100}%` }}
        >
          <span className="absolute -top-0.5 -left-1 size-2.5 rounded-full bg-rose-600" />
        </div>
      </div>
    </div>
  )
}
