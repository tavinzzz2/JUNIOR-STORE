import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ProductGrid } from '@/components/store/ProductGrid'
import { getFeaturedProducts, getCategories } from '@/lib/supabase/queries'

export const metadata: Metadata = {
  title: 'Junior Store — Moda e estilo',
}

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(8),
    getCategories(),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1">

        {/* Hero */}
        <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
            <div className="max-w-xl">
              <span className="inline-block text-blue-200 text-sm font-semibold
                               tracking-widest uppercase mb-4">
                Nova coleção
              </span>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5">
                Estilo que<br />fala por você
              </h1>
              <p className="text-blue-100 text-lg mb-8 leading-relaxed">
                As melhores peças com o melhor preço. Frete grátis em compras acima de R$ 150.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-2 bg-white text-blue-700
                             font-semibold px-6 py-3 rounded-lg hover:bg-blue-50
                             transition-colors shadow-sm"
                >
                  Ver catálogo
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                       viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Categorias */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Categorias</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.slug}`}
                  className="group rounded-xl border border-slate-200 bg-slate-50
                             hover:border-blue-300 hover:bg-blue-50
                             p-4 text-center transition-all"
                >
                  <span className="text-sm font-medium text-slate-700
                                   group-hover:text-blue-700 transition-colors">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Destaques */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Destaques</h2>
            <Link
              href="/catalog"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium
                         flex items-center gap-1 transition-colors"
            >
              Ver todos
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <ProductGrid products={featuredProducts} />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50
                            py-16 text-center">
              <p className="text-slate-400 text-sm">
                Nenhum produto em destaque ainda.{' '}
                <Link href="/catalog" className="text-blue-600 hover:underline">
                  Ver catálogo completo
                </Link>
              </p>
            </div>
          )}
        </section>

      </main>

      <Footer />
    </div>
  )
}
