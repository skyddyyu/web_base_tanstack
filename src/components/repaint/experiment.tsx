import { useState } from 'react'
import { Button } from '@/components/ui/button'
import styles from './experiment.module.css'

const products = [
  { name: '松绿', color: 'bg-teal-50 text-teal-700' },
  { name: '陶红', color: 'bg-orange-50 text-orange-800' },
  { name: '雾蓝', color: 'bg-sky-50 text-sky-700' },
  { name: '麦黄', color: 'bg-amber-50 text-yellow-600' },
] as const

const variants = [
  { id: 'direct', label: '未优化版', property: 'box-shadow' },
  { id: 'fade', label: '优化版', property: 'opacity' },
] as const

type Run = {
  variant: (typeof variants)[number]
  status: '运行中' | '已停止' | '已完成'
}

const initialCount = 12

export function RepaintExperiment() {
  const [count, setCount] = useState(initialCount)
  const [run, setRun] = useState<Run | null>(null)
  const running = run?.status === '运行中'

  function finish(status: '已停止' | '已完成') {
    setRun((current) => current?.status === '运行中' ? { ...current, status } : current)
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          卡片数量
          <select
            className="h-10 rounded-lg border bg-background px-3 tabular-nums disabled:opacity-50"
            value={count}
            disabled={running}
            onChange={(event) => {
              setCount(Number(event.target.value))
              setRun(null)
            }}
          >
            {[12, 24, 48].map((size) => <option key={size}>{size}</option>)}
          </select>
        </label>
        {variants.map((variant) => (
          <Button
            key={variant.id}
            variant={variant.id === 'direct' ? 'outline' : 'default'}
            className="h-10 px-4"
            disabled={running}
            onClick={() => setRun({ variant, status: '运行中' })}
          >
            运行{variant.label}
          </Button>
        ))}
        <Button variant="outline" className="h-10 px-4" disabled={!running} onClick={() => finish('已停止')}>
          停止动画
        </Button>
        <Button
          variant="ghost"
          className="h-10 px-4"
          onClick={() => {
            setRun(null)
            setCount(initialCount)
          }}
        >
          重置实验
        </Button>
      </div>

      <p role="status" className="mt-3 text-sm leading-5 text-muted-foreground">
        {run
          ? `${run.variant.label} · ${run.variant.property} · ${run.status}`
          : '先勾选 Rendering → Paint flashing。'}
      </p>
      <div
        role="group"
        aria-label={`阴影动画实验区，共 ${count} 张商品卡片`}
        className="mt-3 grid grid-cols-[repeat(auto-fit,128px)] justify-center gap-5 rounded-xl border bg-muted/40 px-3 py-6 sm:gap-6 sm:px-6"
      >
        {Array.from({ length: count }, (_, index) => {
          const product = products[index % products.length]
          return (
            <div
              key={index}
              className={`${styles.card} ${running ? styles[run.variant.id] : ''}`}
              // 所有卡片同步播放，只监听第一张卡片或其伪元素的动画结束事件。
              onAnimationEnd={index === 0 ? () => finish('已完成') : undefined}
              aria-hidden="true"
            >
              <div className={`grid h-20 place-items-center rounded-md ${product.color}`}>
                <span className={styles.mug} />
              </div>
              <div className="mt-2 flex justify-between text-xs font-medium">
                <span>{product.name}陶杯</span>
                <span className="tabular-nums">¥ 68</span>
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        每张卡片 128 × 128px。阴影向下偏移 8px，模糊半径 20px，不透明度从 0 到 0.25 再回到 0。两版都用 ease-in-out，每秒一个循环，共 5 秒。
      </p>
    </>
  )
}
