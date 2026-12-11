import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ChevronRight, CodeXml, FolderTree } from 'lucide-react'
import { CategoryIcon } from '@/components/catalog-navigation'
import { catalog, siteName } from '@/lib/catalog'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  const caseCount = catalog.flatMap((category) => category.topics).flatMap((topic) => topic.cases).length

  return (
    <>
      <section className="relative isolate overflow-hidden rounded-3xl bg-[#0c392f] px-6 py-8 text-white sm:px-10 sm:py-9 lg:px-14 lg:py-10">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-[3.35rem]">
            {siteName}
          </h1>
          <p className="mt-4 max-w-sm text-base leading-7 text-[#d1e6df] sm:max-w-md sm:text-lg">
            按主题学习页面结构、样式与交互，通过性能实验观察浏览器怎样加载和渲染网页。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href="#catalog" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#c1f2d8] px-4 text-sm font-semibold text-[#123e31] hover:bg-white">
              浏览实验目录
              <ArrowDown aria-hidden="true" className="size-4" />
            </a>
            <p className="text-sm text-[#d1e6df]">{catalog.length} 个学习目录 · {caseCount} 个实验案例</p>
          </div>
        </div>
        <BrowserIllustration />
      </section>

      <section id="catalog" aria-labelledby="catalog-title" className="mt-8 scroll-mt-5">
        <h2 id="catalog-title" className="text-2xl font-semibold tracking-tight text-[#15332c] sm:text-[1.75rem]">实验目录</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {catalog.map((category) => {
            const count = category.topics.reduce((total, topic) => total + topic.cases.length, 0)

            return (
              <article key={category.id} className="rounded-2xl border border-[#e0e9e4] bg-white transition-colors hover:border-[#acd0c1]">
                <Link
                  to="/catalog/$category"
                  params={{ category: category.id }}
                  className="group flex items-start gap-3.5 rounded-t-2xl px-5 pt-5 pb-4 sm:px-6 sm:pt-6"
                >
                  <CategoryIcon id={category.id} />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg leading-6 font-semibold text-[#15332c] group-hover:text-[#0d694f]">{category.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-neutral-600">{category.description}</p>
                  </div>
                  <ArrowRight aria-hidden="true" className="mt-1 size-[18px] shrink-0 text-[#26755d] transition-transform group-hover:translate-x-0.5" />
                </Link>
                <div className="mx-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-[#edf1ee] py-3.5 sm:mx-6">
                  <ul className="flex flex-wrap items-center gap-1.5">
                    {category.topics.map((topic) => (
                      <li key={topic.id}>
                        <Link
                          to="/catalog/$category/$topic"
                          params={{ category: category.id, topic: topic.id }}
                          className="inline-flex items-center gap-0.5 rounded-md bg-[#f1f6f3] px-2 py-1 text-xs leading-5 font-medium text-[#315c4d] hover:bg-[#deeee6]"
                        >
                          {topic.title}
                          <ChevronRight aria-hidden="true" className="size-3" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <span className="text-xs text-neutral-600">{count ? `${count} 个案例` : '暂无案例'}</span>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}

function BrowserIllustration() {
  return (
    <div aria-hidden="true" className="catalog-hero-art pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 items-center justify-center lg:flex">
      <div className="w-64 rotate-[-6deg] overflow-hidden rounded-2xl border border-[#6fa695]/50 bg-[#184c3e] shadow-2xl shadow-[#082b21]/40">
        <div className="flex items-center gap-1.5 border-b border-[#6fa695]/30 px-4 py-3">
          <span className="size-1.5 rounded-full bg-[#8ed3b2]" />
          <span className="size-1.5 rounded-full bg-[#64a98d]" />
          <span className="size-1.5 rounded-full bg-[#4f8d77]" />
          <span className="ml-4 h-1.5 w-23 rounded-full bg-[#6fa695]/30" />
        </div>
        <div className="flex items-center gap-5 p-5">
          <span className="grid size-17 shrink-0 place-items-center rounded-xl border border-[#7fc6a7]/35 bg-[#2a614e] text-[#bdf3d6]">
            <CodeXml className="size-8" />
          </span>
          <div className="flex flex-1 flex-col gap-2.5">
            <span className="h-1.5 w-2/3 rounded-full bg-[#bdf3d6]/75" />
            <span className="h-1.5 w-full rounded-full bg-[#6fa695]/55" />
            <span className="h-1.5 w-4/5 rounded-full bg-[#6fa695]/40" />
          </div>
        </div>
      </div>
      <span className="absolute right-[16%] bottom-[17%] grid size-12 rotate-9 place-items-center rounded-xl border border-[#a0d2bf]/50 bg-[#276452] text-[#d5fbe5] shadow-lg shadow-[#082b21]/30">
        <FolderTree className="size-5" />
      </span>
    </div>
  )
}
