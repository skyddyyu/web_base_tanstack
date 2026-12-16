import { createFileRoute } from '@tanstack/react-router'
import { CompositeExperiment } from '@/components/composite/experiment'
import { CompositeGuide } from '@/components/composite/guide'
import { siteName } from '@/lib/catalog'

export const Route = createFileRoute('/composite')({
  head: () => ({ meta: [{ title: `合成优化 · ${siteName}` }] }),
  component: CompositePage,
})

function CompositePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">合成优化（Composite）</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        同一组商品卡片左右往返，一版改变 <code>left</code>，另一版使用 <code>transform</code>。如果两版看起来一样流畅，怎样判断浏览器有没有重复计算布局、绘制卡片？
      </p>

      <CompositeExperiment />
      <CompositeGuide />
    </>
  )
}
