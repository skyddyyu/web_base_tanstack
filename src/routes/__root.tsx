import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useLocation,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { CatalogBreadcrumbs, SiteHeader } from '@/components/catalog-navigation'
import { catalog, findLearningCase, siteName } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import styles from '@/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: siteName },
      { name: 'description', content: '通过动手实验学习 HTML、CSS、JavaScript、React 和网页性能优化。' },
    ],
    links: [{ rel: 'stylesheet', href: styles }],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: () => (
    <section>
      <h1 className="text-3xl font-semibold">未找到这个目录或案例</h1>
      <Link to="/" className="mt-4 inline-block font-medium text-teal-800 underline underline-offset-4">返回实验目录</Link>
    </section>
  ),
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
  const pathname = useLocation({ select: (location) => location.pathname })
  const caseLocation = findLearningCase(pathname.replace(/\/$/, ''))
  const [, section, categoryId] = pathname.split('/')
  const activeCategory = caseLocation?.category.id ??
    (section === 'catalog' ? catalog.find((category) => category.id === categoryId)?.id : undefined)

  return (
    <div className={cn('min-h-screen', !caseLocation && 'bg-[#f7faf8]')}>
      <SiteHeader pathname={pathname} activeCategory={activeCategory} />
      <main className={cn('mx-auto w-full px-5 py-8 sm:px-8', caseLocation ? 'max-w-5xl sm:py-12' : 'max-w-6xl')}>
        {caseLocation && (
          <CatalogBreadcrumbs category={caseLocation.category} topic={caseLocation.topic} caseTitle={caseLocation.entry.title} />
        )}
        <Outlet />
      </main>
    </div>
  )
}
