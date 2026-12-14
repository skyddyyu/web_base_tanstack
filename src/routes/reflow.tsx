import { createFileRoute } from '@tanstack/react-router'
import { ReflowExperiment } from '@/components/reflow/experiment'
import { ReflowGuide } from '@/components/reflow/guide'
import { siteName } from '@/lib/catalog'

export const Route = createFileRoute('/reflow')({
  head: () => ({ meta: [{ title: `重排优化 · ${siteName}` }] }),
  component: ReflowPage,
})

function ReflowPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">重排优化（Reflow）</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        给每根条形加宽 10px。两版读写次数相同，结果也一样。先读完所有宽度再写入，浏览器做的布局工作会有什么不同？
      </p>

      <ReflowExperiment />
      <ReflowGuide />
    </>
  )
}
