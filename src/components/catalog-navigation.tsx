import { Link } from '@tanstack/react-router'
import { ArrowRight, Braces, ChevronDown, ChevronRight, CodeXml, FlaskConical, PanelsTopLeft, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { catalog, siteName, type Category, type Topic } from '@/lib/catalog'
import { cn } from '@/lib/utils'

const categoryAppearance = {
  performance: { Icon: Zap, colors: 'bg-teal-50 text-teal-800' },
  html: { Icon: CodeXml, colors: 'bg-orange-50 text-orange-800' },
  css: { Icon: PanelsTopLeft, colors: 'bg-sky-50 text-sky-800' },
  javascript: { Icon: Braces, colors: 'bg-violet-50 text-violet-800' },
}

export function CategoryIcon({ id }: { id: Category['id'] }) {
  const { Icon, colors } = categoryAppearance[id]

  return (
    <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', colors)}>
      <Icon aria-hidden="true" className="size-5" />
    </span>
  )
}

export function SiteHeader({ pathname, activeCategory }: { pathname: string; activeCategory?: Category['id'] }) {
  const [openCategory, setOpenCategory] = useState<Category['id'] | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const navClass =
    'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-neutral-600 hover:bg-teal-50 hover:text-teal-950 sm:px-3'
  const activeClass = 'bg-teal-50 text-teal-950'

  useEffect(() => {
    setOpenCategory(null)
  }, [pathname])

  useEffect(() => {
    if (!openCategory) return

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setOpenCategory(null)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer)
  }, [openCategory])

  return (
    <header className="border-b border-[#e5ebe9] bg-white">
      <div className="mx-auto flex min-h-[4.5rem] max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
        <Link to="/" className="inline-flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-[#15332c]">
          <span className="grid size-9 place-items-center rounded-xl bg-[#0d5a47] text-white">
            <FlaskConical aria-hidden="true" className="size-[19px]" />
          </span>
          {siteName}
        </Link>

        <nav ref={navRef} aria-label="主导航" className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <Link to="/" activeOptions={{ exact: true }} className={cn(navClass, 'aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-950')}>
            首页
          </Link>
          {catalog.map((category) => {
            const isOpen = openCategory === category.id
            const menuId = `nav-${category.id}`

            return (
              <div
                key={category.id}
                className="sm:relative"
                onBlur={(event) => {
                  if (isOpen && !event.currentTarget.contains(event.relatedTarget)) setOpenCategory(null)
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Escape' || !isOpen) return
                  event.preventDefault()
                  event.currentTarget.querySelector('button')?.focus()
                  setOpenCategory(null)
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={menuId}
                  className={cn(navClass, 'cursor-pointer', (activeCategory === category.id || isOpen) && activeClass)}
                  onClick={() => setOpenCategory(isOpen ? null : category.id)}
                >
                  {category.title}
                  <ChevronDown aria-hidden="true" className={cn('size-3.5', isOpen && 'rotate-180')} />
                </button>
                <ul
                  id={menuId}
                  hidden={!isOpen}
                  className="absolute inset-x-5 z-20 mt-2 space-y-0.5 rounded-xl border border-[#e5ebe9] bg-white p-2 text-sm shadow-lg sm:inset-x-auto sm:right-0 sm:w-56"
                >
                  <li className="mb-1 border-b border-[#e5ebe9] pb-1">
                    <Link
                      to="/catalog/$category"
                      params={{ category: category.id }}
                      activeOptions={{ exact: true }}
                      className="flex items-center justify-between gap-2 rounded-md px-3 py-2.5 font-medium text-[#0d5a47] hover:bg-teal-50 aria-[current=page]:bg-teal-50"
                      onClick={() => setOpenCategory(null)}
                    >
                      查看目录
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </li>
                  {category.topics.map((topic) => (
                    <li key={topic.id}>
                      <Link
                        to="/catalog/$category/$topic"
                        params={{ category: category.id, topic: topic.id }}
                        activeOptions={{ exact: true }}
                        className="block rounded-md px-3 py-2.5 text-neutral-700 hover:bg-teal-50 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-950"
                        onClick={() => setOpenCategory(null)}
                      >
                        {topic.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

export function CatalogBreadcrumbs({ category, topic, caseTitle }: { category: Category; topic?: Topic; caseTitle?: string }) {
  const linkClass = 'hover:text-[#0d5a47] hover:underline underline-offset-4'

  return (
    <nav aria-label="面包屑" className="mb-6 text-sm text-neutral-600 sm:mb-8">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li><Link to="/" className={linkClass}>首页</Link></li>
        <li className="flex items-center gap-2">
          <ChevronRight aria-hidden="true" className="size-3.5 text-neutral-400" />
          {topic ? (
            <Link to="/catalog/$category" params={{ category: category.id }} className={linkClass}>{category.title}</Link>
          ) : (
            <span aria-current="page" className="font-medium text-[#15332c]">{category.title}</span>
          )}
        </li>
        {topic && (
          <li className="flex items-center gap-2">
            <ChevronRight aria-hidden="true" className="size-3.5 text-neutral-400" />
            {caseTitle ? (
              <Link to="/catalog/$category/$topic" params={{ category: category.id, topic: topic.id }} className={linkClass}>{topic.title}</Link>
            ) : (
              <span aria-current="page" className="font-medium text-[#15332c]">{topic.title}</span>
            )}
          </li>
        )}
        {caseTitle && (
          <li className="flex items-center gap-2">
            <ChevronRight aria-hidden="true" className="size-3.5 text-neutral-400" />
            <span aria-current="page" className="font-medium text-[#15332c]">{caseTitle}</span>
          </li>
        )}
      </ol>
    </nav>
  )
}
