import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import styles from '@/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: '页面加载实验室' },
      { name: 'description', content: '用 TanStack Start 学习页面加载优化。' },
    ],
    links: [{ rel: 'stylesheet', href: styles }],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const navClass =
    'rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:text-foreground'

  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-2 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5 text-sm font-semibold sm:text-base">
            <span aria-hidden="true" className="size-2.5 rounded-sm bg-teal-600" />
            页面加载实验室
          </Link>
          <nav aria-label="主导航" className="flex flex-wrap gap-1">
            <Link to="/" activeOptions={{ exact: true }} className={navClass}>
              首页
            </Link>
            <Link to="/lab" className={navClass}>
              加载基线
            </Link>
            <Link to="/layout-shifts" className={navClass}>
              布局偏移
            </Link>
            <Link to="/script-parsing" className={navClass}>
              脚本阻塞
            </Link>
            <Link to="/preconnect" className={navClass}>
              preconnect
            </Link>
            <Link to="/preload" className={navClass}>
              preload
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
        <Outlet />
      </main>
    </>
  )
}
