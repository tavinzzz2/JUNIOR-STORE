import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ProductGrid } from '@/components/store/ProductGrid'
import { CatalogFilters } from '@/components/store/CatalogFilters'
import { getProducts, getCategories } from '@/lib/supabase/queries'
import type { FilterState } from '@/types'

export const metadata: Metadata = { title: 'Catálogo' }

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function CatalogPage({ searchParams }: PageProps) {
  const params = await searchParams

  // Monta o FilterState a partir dos searchParams da URL
  const filters: FilterState = {
    search:      typeof params.search     === 'string' ? params.search     : undefined,
    category_id: typeof params.category   === 'string' ? params.category   : undefined,
    sort:        typeof params.sort       === 'string'
                   ? (params.sort as FilterState['sort'])
                   : 'newest',
    min_price:   params.min_price ? Number(params.min_price) : undefined,
    max_price:   params.max_price ? Number(params.max_price) : undefined,
  }

  const [products, categories] = await Promise.all([
    getProducts(filters),
    getCategories(),
  ])

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

      {/* Cabeçalho */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Catálogo</h1>
        <p className="text-slate-500 text-sm mt-1">
          {products.length} {products.length === 1 ? 'produto' : 'produtos'} encontrados
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">

        {/* Filtros */}
        <Suspense fallback={<div className="w-full lg:w-60 shrink-0" />}>
          <CatalogFilters categories={categories} />
        </Suspense>

        {/* Grid de produtos */}
        <div className="flex-1 min-w-0">
          <ProductGrid products={products} />
        </div>
      </div>
    </div>
  )
}
