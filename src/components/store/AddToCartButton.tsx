'use client'

import { useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import type { Product } from '@/types'

interface AddToCartButtonProps {
  product:  Product
  quantity: number
}

export function AddToCartButton({ product, quantity }: AddToCartButtonProps) {
  const addItem    = useCartStore(s => s.addItem)
  const [added, setAdded] = useState(false)

  const isOutOfStock = product.stock === 0

  function handleAdd() {
    if (isOutOfStock) return
    addItem(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (isOutOfStock) {
    return (
      <button
        disabled
        className="w-full flex items-center justify-center gap-2
                   bg-slate-100 text-slate-400 font-semibold text-base
                   rounded-xl px-6 py-4 cursor-not-allowed"
      >
        Produto esgotado
      </button>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className={`w-full flex items-center justify-center gap-2
                  font-semibold text-base rounded-xl px-6 py-4
                  transition-all duration-200 focus:outline-none
                  focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                  ${added
                    ? 'bg-green-600 text-white scale-[0.98]'
                    : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white'
                  }`}
    >
      {added ? (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Adicionado!
        </>
      ) : (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8"  cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0
                     1.95-1.57l1.65-7.43H5.12" />
          </svg>
          Adicionar ao carrinho
        </>
      )}
    </button>
  )
}
