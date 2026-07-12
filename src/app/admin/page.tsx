import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Produtos — Admin' }

export default function AdminProductsPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Produtos</h1>
          <p className="text-slate-500 mt-1">Gerenciamento de produtos — Etapa 3.</p>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <p className="text-slate-400 text-sm">Produtos serão listados aqui.</p>
      </div>
    </div>
  )
}
