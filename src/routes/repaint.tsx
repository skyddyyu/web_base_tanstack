import { createFileRoute } from '@tanstack/react-router'
import { RepaintExperiment } from '@/components/repaint/experiment'
import { RepaintGuide } from '@/components/repaint/guide'
import { siteName } from '@/lib/catalog'

export const Route = createFileRoute('/repaint')({
  head: () => ({ meta: [{ title: `重绘优化 · ${siteName}` }] }),
  component: RepaintPage,
})

function RepaintPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">重绘优化（Repaint）</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        商品卡片的位置和尺寸都不变，只有阴影在淡入淡出。直接改变阴影，和先画好阴影再改变透明度，浏览器每帧要做的工作一样吗？
      </p>

      <RepaintExperiment />
      <RepaintGuide />
    </>
  )
}
