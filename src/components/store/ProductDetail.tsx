'use client'

import { useState } from 'react'
import { QuantitySelector } from './QuantitySelector'
import { AddToCartButton }  from './AddToCartButton'
import { formatCurrency, calcDiscount } from '@/lib/utils'
import type { Product } from '@/types'

interface ProductDetailProps {
  product: Product
}

export function ProductDetail({ product }: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1)
  const discount = calcDiscount(product.price, product.compare_price ?? 0)

  return (
    <div className="flex flex-col gap-5">

      {/* Nome */}
      <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
        {product.name}
      </h1>

      {/* Preço */}
      <div className="flex items-baseline gap-3 flex-wrap">
        <span className="text-3xl font-bold text-slate-900">
          {formatCurrency(product.price)}
        </span>
        {product.compare_price && product.compare_price > product.price && (
          <>
            <span className="text-lg text-slate-400 line-through">
              {formatCurrency(product.compare_price)}
            </span>
            <span className="bg-red-100 text-red-600 text-sm font-bold
                             px-2 py-0.5 rounded-full">
              -{discount}%
            </span>
          </>
        )}
      </div>

      {/* SKU */}
      {product.sku && (
        <p className="text-xs text-slate-400">
          SKU: <span className="font-mono">{product.sku}</span>
        </p>
      )}

      {/* Estoque */}
      <div className="flex items-center gap-2">
        {product.stock > 0 ? (
          <>
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            <span className="text-sm text-slate-600">
              {product.stock <= 5
                ? `Apenas ${product.stock} em estoque`
                : 'Em estoque'}
            </span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
            <span className="text-sm text-red-600 font-medium">Esgotado</span>
          </>
        )}
      </div>

      {/* Descrição */}
      {product.description && (
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-1.5">Descrição</h2>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>
      )}

      {/* Separador */}
      <div className="border-t border-slate-200" />

      {/* Quantidade + botão */}
      {product.stock > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Quantidade</span>
            <QuantitySelector
              value={quantity}
              max={product.stock}
              onChange={setQuantity}
            />
          </div>
          <AddToCartButton product={product} quantity={quantity} />
        </div>
      )}

      {product.stock === 0 && (
        <AddToCartButton product={product} quantity={0} />
      )}

      {/* Info de pagamento */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="text-green-600 shrink-0">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Pagamento seguro via Mercado Pago
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="text-blue-600 shrink-0">
            <rect width="20" height="14" x="2" y="5" rx="2" />
            <path d="M2 10h20" />
          </svg>
          PIX ou cartão de crédito
        </div>
      </div>
    </div>
  )
}
