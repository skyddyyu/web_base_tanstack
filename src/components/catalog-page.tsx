import { Link } from '@tanstack/react-router'
import { ArrowRight, ChevronRight, FlaskConical, Folder, FolderOpen } from 'lucide-react'
import { CatalogBreadcrumbs, CategoryIcon } from '@/components/catalog-navigation'
import type { Category, Topic } from '@/lib/catalog'

const sidebarLinkClass = 'flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-700 hover:bg-[#f1f6f3] aria-[current=page]:bg-[#e9f4ee] aria-[current=page]:font-semibold aria-[current=page]:text-[#145642]'

export function CatalogPage({ category, topic }: { category: Category; topic?: Topic }) {
  return (
    <>
      <CatalogBreadcrumbs category={category} topic={topic} />
      <header className="rounded-2xl border border-[#e0e9e4] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryIcon id={category.id} />
          <h1 className="text-3xl font-semibold tracking-tight text-[#15332c] sm:text-4xl">{topic?.title ?? category.title}</h1>
        </div>
        <p className="mt-4 max-w-2xl leading-7 text-neutral-600">{topic?.description ?? category.description}</p>
      </header>

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label={`${category.title}的子目录`} className="rounded-2xl border border-[#e0e9e4] bg-white p-3">
          <Link to="/catalog/$category" params={{ category: category.id }} activeOptions={{ exact: true }} className={sidebarLinkClass}>
            <FolderOpen aria-hidden="true" className="size-4 shrink-0" />
            目录概览
          </Link>
          <ul className="mt-1 space-y-1">
            {category.topics.map((item) => (
              <li key={item.id}>
                <Link
                  to="/catalog/$category/$topic"
                  params={{ category: category.id, topic: item.id }}
                  activeOptions={{ exact: true }}
                  className={sidebarLinkClass}
                >
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {topic ? <CaseList topic={topic} /> : <TopicList category={category} />}
      </div>
    </>
  )
}

function TopicList({ category }: { category: Category }) {
  return (
    <section aria-labelledby="topics-title">
      <h2 id="topics-title" className="text-xl font-semibold text-[#15332c]">子目录</h2>
      <ul className="mt-3 space-y-3">
        {category.topics.map((topic) => (
          <li key={topic.id}>
            <Link
              to="/catalog/$category/$topic"
              params={{ category: category.id, topic: topic.id }}
              className="group flex items-start gap-3.5 rounded-xl border border-[#e0e9e4] bg-white p-4 hover:border-[#acd0c1] sm:p-5"
            >
              <Folder aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#26755d]" />
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-[#15332c] group-hover:text-[#0d694f]">{topic.title}</h3>
                <p className="mt-1 text-sm leading-6 text-neutral-600">{topic.description}</p>
                <p className="mt-2 text-xs text-neutral-600">{topic.cases.length ? `${topic.cases.length} 个案例` : '暂无案例'}</p>
              </div>
              <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#26755d]" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function CaseList({ topic }: { topic: Topic }) {
  return (
    <section aria-labelledby="cases-title">
      <h2 id="cases-title" className="text-xl font-semibold text-[#15332c]">学习案例</h2>
      {topic.cases.length ? (
        <ul className="mt-3 divide-y divide-[#edf1ee] rounded-xl border border-[#e0e9e4] bg-white">
          {topic.cases.map((entry) => (
            <li key={entry.to}>
              <Link to={entry.to} className="group flex items-center gap-3.5 rounded-xl p-4 hover:bg-[#f3f8f5] sm:p-5">
                <FlaskConical aria-hidden="true" className="size-5 shrink-0 text-[#26755d]" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#15332c] group-hover:text-[#0d694f]">{entry.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-neutral-600">{entry.description}</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#26755d]" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-[#becfc6] bg-white px-5 py-8 text-sm text-neutral-600">
          此子目录暂无案例。
        </p>
      )}
    </section>
  )
}
