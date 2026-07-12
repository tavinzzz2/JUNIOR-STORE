import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProductBySlug, getProducts } from '@/lib/supabase/queries'
import { ImageGallery }  from '@/components/store/ImageGallery'
import { ProductDetail } from '@/components/store/ProductDetail'
import { ProductGrid }   from '@/components/store/ProductGrid'

interface PageProps {
  params: Promise<{ slug: string }>
}

// Gera metadata dinâmica
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug }  = await params
  const product   = await getProductBySlug(slug)
  if (!product) return { title: 'Produto não encontrado' }
  return {
    title:       product.name,
    description: product.description ?? undefined,
    openGraph: {
      title:       product.name,
      description: product.description ?? undefined,
      images:      product.images?.[0] ? [product.images[0]] : [],
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  const product  = await getProductBySlug(slug)

  if (!product) notFound()

  // Produtos relacionados da mesma categoria (máx 4, excluindo o atual)
  const related = product.category_id
    ? (await getProducts({ category_id: product.category_id }))
        .filter(p => p.id !== product.id)
        .slice(0, 4)
    : []

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-400 mb-6">
        <Link href="/"       className="hover:text-slate-600 transition-colors">Início</Link>
        <span>/</span>
        <Link href="/catalog" className="hover:text-slate-600 transition-colors">Catálogo</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium truncate max-w-[200px]">
          {product.name}
        </span>
      </nav>

      {/* Layout produto */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-16">

        {/* Galeria */}
        <ImageGallery images={product.images ?? []} name={product.name} />

        {/* Detalhes + CTA */}
        <ProductDetail product={product} />
      </div>

      {/* Produtos relacionados */}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            Produtos relacionados
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
