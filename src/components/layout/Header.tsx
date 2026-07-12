'use client'

import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'

export function Header() {
  const totalItems = useCartStore(s => s.totalItems())

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link
            href="/"
            className="text-xl font-bold text-slate-900 tracking-tight shrink-0
                       hover:text-blue-600 transition-colors"
          >
            Junior Store
          </Link>

          {/* Nav central */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link href="/catalog" className="hover:text-blue-600 transition-colors">
              Catálogo
            </Link>
          </nav>

          {/* Ações direita */}
          <div className="flex items-center gap-1">

            {/* Busca — mobile */}
            <Link
              href="/catalog"
              className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900
                         hover:bg-slate-100 transition-colors"
              aria-label="Buscar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Link>

            {/* Carrinho com badge */}
            <Link
              href="/cart"
              className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900
                         hover:bg-slate-100 transition-colors"
              aria-label="Carrinho"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8"  cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0
                         1.95-1.57l1.65-7.43H5.12" />
              </svg>

              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px]
                                 bg-blue-600 text-white text-[10px] font-bold
                                 rounded-full flex items-center justify-center px-1">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
