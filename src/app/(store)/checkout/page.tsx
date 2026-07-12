import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckoutForm } from '@/components/checkout/CheckoutForm'
import { OrderSummary } from '@/components/checkout/OrderSummary'

export const metadata: Metadata = { title: 'Checkout' }

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-400 mb-6">
        <Link href="/"      className="hover:text-slate-600 transition-colors">Início</Link>
        <span>/</span>
        <Link href="/cart"  className="hover:text-slate-600 transition-colors">Carrinho</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">Checkout</span>
      </nav>

      <h1 className="text-2xl font-bold text-slate-900 mb-8">Finalizar compra</h1>

      {/* Layout duas colunas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

        {/* Formulário — ocupa 2/3 */}
        <div className="lg:col-span-2">
          <CheckoutForm />
        </div>

        {/* Resumo — ocupa 1/3, sticky */}
        <div className="lg:col-span-1 lg:sticky lg:top-24">
          <OrderSummary />
        </div>
      </div>
    </div>
  )
}
