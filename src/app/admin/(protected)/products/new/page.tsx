import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductForm }         from '@/components/admin/ProductForm'
import { adminGetCategories }  from '@/lib/admin/queries'

export const metadata: Metadata = { title: 'Novo produto — Admin' }

export default async function NewProductPage() {
  const categories = await adminGetCategories()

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
        <h1 className="text-2xl font-bold text-slate-900">Novo produto</h1>
      </div>
      <ProductForm categories={categories} />
    </div>
  )
}
