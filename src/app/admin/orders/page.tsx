import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Pedidos — Admin' }

export default function AdminOrdersPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Pedidos</h1>
        <p className="text-slate-500 mt-1">Gerenciamento de pedidos — Etapa 5.</p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
        <p className="text-slate-400 text-sm">Pedidos serão listados aqui.</p>
      </div>
    </div>
  )
}
