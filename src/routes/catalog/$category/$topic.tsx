import { createFileRoute, notFound } from '@tanstack/react-router'
import { CatalogPage } from '@/components/catalog-page'
import { catalog, siteName } from '@/lib/catalog'

export const Route = createFileRoute('/catalog/$category/$topic')({
  loader: ({ params }) => {
    const category = catalog.find((item) => item.id === params.category)
    const topic = category?.topics.find((item) => item.id === params.topic)
    if (!category || !topic) throw notFound()
    return { category, topic }
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.topic.title} · ${siteName}` }] : [],
  }),
  component: TopicRoute,
})

function TopicRoute() {
  const { category, topic } = Route.useLoaderData()
  return <CatalogPage category={category} topic={topic} />
}
