import { Camera, Headphones, ShoppingBag, Watch } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import styles from './experiment.module.css'

const products = [
  { name: '无线耳机', price: 269, icon: Headphones, color: 'bg-teal-50 text-teal-800' },
  { name: '随身相机', price: 699, icon: Camera, color: 'bg-amber-50 text-amber-800' },
  { name: '运动手表', price: 359, icon: Watch, color: 'bg-sky-50 text-sky-800' },
  { name: '帆布提包', price: 129, icon: ShoppingBag, color: 'bg-orange-50 text-orange-800' },
] as const

const variants = [
  { id: 'position', label: '未优化版', property: 'left' },
  { id: 'translate', label: '优化版', property: 'translateX()' },
] as const

type Run = {
  variant: (typeof variants)[number]
  status: '运行中' | '已停止' | '已完成'
}

const initialCount = 10

export function CompositeExperiment() {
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
          运动元素数量
          <select
            className="h-10 rounded-lg border bg-background px-3 tabular-nums disabled:opacity-50"
            value={count}
            disabled={running}
            onChange={(event) => {
              setCount(Number(event.target.value))
              setRun(null)
            }}
          >
            {[1, 10, 30, 50].map((size) => <option key={size}>{size}</option>)}
          </select>
        </label>
        {variants.map((variant) => (
          <Button
            key={variant.id}
            variant={variant.id === 'position' ? 'outline' : 'default'}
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
          : '先在 Performance 面板开始录制，再运行一版。'}
      </p>
      <div
        role="group"
        aria-label={`商品轮播实验区，共 ${count} 条轨道`}
        className={`mt-3 grid gap-x-8 gap-y-3 rounded-xl border bg-muted/40 p-4 md:grid-cols-2 ${running ? styles[run.variant.id] : ''}`}
      >
        {Array.from({ length: count }, (_, index) => {
          const { name, price, icon: Icon, color } = products[index % products.length]
          return (
            <div key={index} className={styles.track} aria-hidden="true">
              <div
                className={`${styles.card} flex items-center gap-2 rounded-lg border bg-card px-2`}
                onAnimationEnd={index === 0 ? () => finish('已完成') : undefined}
              >
                <span className={`grid size-8 place-items-center rounded-md ${color}`}>
                  <Icon size={20} strokeWidth={1.6} />
                </span>
                <div className="text-xs leading-4">
                  <p className="font-medium">{name}</p>
                  <p className="text-muted-foreground tabular-nums">¥ {price}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        卡片固定为 112 × 48px，从轨道左端出发，向右滑到尽头再返回。两版均使用 ease-in-out，单程 1.25 秒，往返两次共 5 秒。
      </p>
    </>
  )
}
