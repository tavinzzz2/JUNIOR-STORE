'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback, useTransition } from 'react'
import type { Category } from '@/types'

interface CatalogFiltersProps {
  categories: Category[]
}

export function CatalogFilters({ categories }: CatalogFiltersProps) {
  const router      = useRouter()
  const pathname    = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Lê valores atuais da URL
  const currentSearch     = searchParams.get('search')     ?? ''
  const currentCategory   = searchParams.get('category')   ?? ''
  const currentSort       = searchParams.get('sort')       ?? 'newest'
  const currentMinPrice   = searchParams.get('min_price')  ?? ''
  const currentMaxPrice   = searchParams.get('max_price')  ?? ''

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      // Reseta paginação ao filtrar
      params.delete('page')
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
      })
    },
    [router, pathname, searchParams]
  )

  function clearAll() {
    startTransition(() => {
      router.push(pathname, { scroll: false })
    })
  }

  const hasFilters = currentSearch || currentCategory || currentMinPrice ||
                     currentMaxPrice || (currentSort && currentSort !== 'newest')

  return (
    <aside className="w-full lg:w-60 shrink-0 space-y-6">

      {/* Busca */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase
                          tracking-wider mb-2">
          Busca
        </label>
        <div className="relative">
          <input
            type="search"
            defaultValue={currentSearch}
            placeholder="Buscar produtos…"
            onChange={e => updateParam('search', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white
                       pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                       transition-colors"
          />
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>
      </div>

      {/* Categorias */}
      {categories.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase
                            tracking-wider mb-2">
            Categoria
          </label>
          <div className="space-y-1">
            <button
              onClick={() => updateParam('category', '')}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors
                          ${!currentCategory
                            ? 'bg-blue-50 text-blue-700 font-medium'
                            : 'text-slate-600 hover:bg-slate-100'}`}
            >
              Todas
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => updateParam('category', cat.slug)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors
                            ${currentCategory === cat.slug
                              ? 'bg-blue-50 text-blue-700 font-medium'
                              : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Ordenação */}
      <div>
        <label htmlFor="sort" className="block text-xs font-semibold text-slate-500 uppercase
                                         tracking-wider mb-2">
          Ordenar por
        </label>
        <select
          id="sort"
          value={currentSort}
          onChange={e => updateParam('sort', e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2
                     text-sm text-slate-900
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                     transition-colors"
        >
          <option value="newest">Mais recentes</option>
          <option value="price_asc">Menor preço</option>
          <option value="price_desc">Maior preço</option>
          <option value="name_asc">Nome A–Z</option>
        </select>
      </div>

      {/* Faixa de preço */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase
                          tracking-wider mb-2">
          Preço
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Mín"
            defaultValue={currentMinPrice}
            onChange={e => updateParam('min_price', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2
                       text-sm text-slate-900 placeholder:text-slate-400
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                       transition-colors"
          />
          <span className="text-slate-400 text-sm shrink-0">–</span>
          <input
            type="number"
            min="0"
            placeholder="Máx"
            defaultValue={currentMaxPrice}
            onChange={e => updateParam('max_price', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2
                       text-sm text-slate-900 placeholder:text-slate-400
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                       transition-colors"
          />
        </div>
      </div>

      {/* Limpar filtros */}
      {hasFilters && (
        <button
          onClick={clearAll}
          disabled={isPending}
          className="w-full text-sm text-slate-500 hover:text-red-600
                     hover:bg-red-50 border border-slate-200 hover:border-red-200
                     rounded-lg px-3 py-2 transition-colors disabled:opacity-50"
        >
          Limpar filtros
        </button>
      )}

      {/* Indicador de loading */}
      {isPending && (
        <p className="text-xs text-blue-600 text-center animate-pulse">
          Filtrando…
        </p>
      )}
    </aside>
  )
}
