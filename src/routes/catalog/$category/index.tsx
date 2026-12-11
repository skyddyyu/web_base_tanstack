import { createFileRoute, notFound } from '@tanstack/react-router'
import { CatalogPage } from '@/components/catalog-page'
import { catalog, siteName } from '@/lib/catalog'

export const Route = createFileRoute('/catalog/$category/')({
  loader: ({ params }) => {
    const category = catalog.find((item) => item.id === params.category)
    if (!category) throw notFound()
    return category
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.title} · ${siteName}` }] : [],
  }),
  component: CategoryRoute,
})

function CategoryRoute() {
  const category = Route.useLoaderData()
  return <CatalogPage category={category} />
}
