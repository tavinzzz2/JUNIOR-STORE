import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductForm }        from '@/components/admin/ProductForm'
import { adminGetProductById, adminGetCategories } from '@/lib/admin/queries'

interface PageProps { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id }  = await params
  const product = await adminGetProductById(id)
  return { title: product ? `${product.name} — Admin` : 'Produto não encontrado' }
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params
  const [product, categories] = await Promise.all([
    adminGetProductById(id),
    adminGetCategories(),
  ])

  if (!product) notFound()

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin/products"
          className="text-slate-400 hover:text-slate-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 19-7-7 7-7" /><path d="M19 12H5" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
          <p className="text-slate-400 text-xs mt-0.5 font-mono">{product.id}</p>
        </div>
      </div>
      <ProductForm product={product} categories={categories} />
    </div>
  )
}
