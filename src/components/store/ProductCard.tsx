import Link from 'next/link'
import Image from 'next/image'
import { formatCurrency, calcDiscount } from '@/lib/utils'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const discount    = calcDiscount(product.price, product.compare_price ?? 0)
  const mainImage   = product.images?.[0] ?? null
  const isOutOfStock = product.stock === 0

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col bg-white rounded-xl border border-slate-200
                 overflow-hidden hover:shadow-md hover:border-slate-300
                 transition-all duration-200"
    >
      {/* Imagem */}
      <div className="relative aspect-square bg-slate-50 overflow-hidden">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"
                 viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
                 className="text-slate-300">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        )}

        {/* Badge desconto */}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white
                           text-xs font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}

        {/* Badge sem estoque */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-sm font-semibold text-slate-500 bg-white
                             border border-slate-200 rounded-full px-3 py-1">
              Esgotado
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-3">
        <p className="text-xs text-slate-400 mb-0.5 truncate">
          {product.category_id ? '' : 'Sem categoria'}
        </p>
        <h3 className="text-sm font-medium text-slate-900 leading-snug
                       line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto flex items-baseline gap-2">
          <span className="text-base font-bold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          {product.compare_price && product.compare_price > product.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatCurrency(product.compare_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
