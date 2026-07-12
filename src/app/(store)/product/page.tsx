import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Produto' }

export default function ProductPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Produto</h1>
      <p className="text-slate-500">As páginas de produto serão implementadas na Etapa 4.</p>
    </div>
  )
}
