import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { adminGetProducts } from '@/lib/admin/queries'
import { formatCurrency }   from '@/lib/utils'

export const metadata: Metadata = { title: 'Produtos — Admin' }

export default async function AdminProductsPage() {
  const products = await adminGetProducts()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Produtos</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {products.length} {products.length === 1 ? 'produto' : 'produtos'} cadastrados
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                     text-white font-medium text-sm rounded-lg px-4 py-2.5
                     transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" /><path d="M12 5v14" />
          </svg>
          Novo produto
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
               className="text-slate-300 mx-auto mb-3">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          </svg>
          <p className="text-slate-500 text-sm mb-4">Nenhum produto cadastrado ainda.</p>
          <Link href="/admin/products/new"
                className="text-blue-600 hover:underline text-sm font-medium">
            Criar primeiro produto →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Produto
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                  Categoria
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Preço
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">
                  Estoque
                </th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden
                                      bg-slate-100 shrink-0">
                        {product.images?.[0] ? (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                                 viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
                                 className="text-slate-300">
                              <rect width="18" height="18" x="3" y="3" rx="2" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate max-w-[200px]">
                          {product.name}
                        </p>
                        {product.sku && (
                          <p className="text-xs text-slate-400 font-mono">{product.sku}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden sm:table-cell">
                    {product.category?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell">
                    <span className={product.stock === 0
                      ? 'text-red-500 font-medium'
                      : product.stock <= 5
                        ? 'text-orange-500 font-medium'
                        : 'text-slate-700'}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full
                                     text-xs font-medium
                                     ${product.is_active
                                       ? 'bg-green-100 text-green-700'
                                       : 'bg-slate-100 text-slate-500'}`}>
                      {product.is_active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700
                                 transition-colors"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
