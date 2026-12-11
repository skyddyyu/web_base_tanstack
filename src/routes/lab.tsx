import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { siteName } from '@/lib/catalog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export const Route = createFileRoute('/lab')({
  head: () => ({ meta: [{ title: `加载基线 · ${siteName}` }] }),
  component: LabPage,
})

function LabPage() {
  const [count, setCount] = useState(0)

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">加载基线</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
        在 Chrome DevTools 的 Network 面板中分别观察直接刷新和站内跳转，比较文档与脚本的请求。
      </p>

      <Card className="mt-8 max-w-md">
        <CardHeader>
          <CardTitle>
            <h2>交互检查</h2>
          </CardTitle>
          <CardDescription>点击按钮确认 React 已接管页面交互。</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-5">
          <Button onClick={() => setCount((value) => value + 1)}>增加计数</Button>
          <output className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            点击次数 {count}
          </output>
        </CardContent>
      </Card>
    </>
  )
}
