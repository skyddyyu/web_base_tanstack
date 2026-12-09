import { Link, createFileRoute } from '@tanstack/react-router'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  return (
    <section className="rounded-2xl border border-teal-200 bg-teal-50 px-6 py-12 text-teal-950 sm:px-12 sm:py-20">
      <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-6xl">
        页面加载实验室
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-teal-900 sm:text-lg">
        从一个可重复测量的页面开始，观察首屏渲染、路由跳转和页面何时可以交互。
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/lab"
          className={cn(buttonVariants(), 'h-11 bg-teal-800 px-5 text-white hover:bg-teal-900')}
        >
          打开加载基线
          <span aria-hidden="true">→</span>
        </Link>
        <Link
          to="/layout-shifts"
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 px-5')}
        >
          布局偏移案例
        </Link>
        <Link
          to="/script-parsing"
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 px-5')}
        >
          脚本阻塞案例
        </Link>
        <Link
          to="/preconnect"
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 px-5')}
        >
          preconnect 案例
        </Link>
        <Link
          to="/preload"
          className={cn(buttonVariants({ variant: 'outline' }), 'h-11 px-5')}
        >
          preload 案例
        </Link>
      </div>
    </section>
  )
}
