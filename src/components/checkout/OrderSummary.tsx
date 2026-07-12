'use client'

import Image from 'next/image'
import { useCartStore } from '@/store/cartStore'
import { formatCurrency } from '@/lib/utils'

export function OrderSummary() {
  const items    = useCartStore(s => s.items)
  const subtotal = useCartStore(s => s.subtotal())

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">
      <h2 className="text-base font-semibold text-slate-900 mb-4">
        Resumo do pedido
      </h2>

      {/* Itens */}
      <ul className="space-y-3 mb-5">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="flex items-center gap-3">
            {/* Imagem */}
            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white
                            border border-slate-200 shrink-0">
              {product.images?.[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                       viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
                       className="text-slate-300">
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                </div>
              )}
              {/* Badge quantidade */}
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-blue-600
                               text-white text-[10px] font-bold rounded-full
                               flex items-center justify-center leading-none">
                {quantity}
              </span>
            </div>

            {/* Nome + preço */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {product.name}
              </p>
              <p className="text-xs text-slate-500">
                {formatCurrency(product.price)} × {quantity}
              </p>
            </div>

            {/* Total item */}
            <span className="text-sm font-semibold text-slate-900 shrink-0">
              {formatCurrency(product.price * quantity)}
            </span>
          </li>
        ))}
      </ul>

      {/* Totais */}
      <div className="border-t border-slate-200 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Subtotal</span>
          <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Frete</span>
          <span className="text-slate-400 italic text-xs">A calcular</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-slate-200">
          <span className="font-semibold text-slate-900">Total</span>
          <span className="font-bold text-lg text-slate-900">
            {formatCurrency(subtotal)}
          </span>
        </div>
      </div>

      {/* Selos */}
      <div className="mt-5 pt-4 border-t border-slate-200 space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="text-green-500 shrink-0">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Pagamento seguro via Mercado Pago
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="text-blue-500 shrink-0">
            <rect width="20" height="14" x="2" y="5" rx="2" />
            <path d="M2 10h20" />
          </svg>
          PIX ou cartão de crédito
        </div>
      </div>
    </div>
  )
}
