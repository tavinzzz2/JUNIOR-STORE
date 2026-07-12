import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { adminGetOrderById } from '@/lib/admin/queries'
import { OrderStatusUpdater } from '@/components/admin/OrderStatusUpdater'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import type { OrderStatus, PaymentStatus } from '@/types'

interface PageProps { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Pedido #${id.slice(0, 8).toUpperCase()} — Admin` }
}

const statusLabel: Record<OrderStatus, string> = {
  pending: 'Pendente', paid: 'Pago', processing: 'Processando',
  shipped: 'Enviado', delivered: 'Entregue', cancelled: 'Cancelado',
}
const statusColor: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700', shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700',
}
const payLabel: Record<PaymentStatus, string> = {
  pending: 'Pendente', approved: 'Aprovado', rejected: 'Recusado', refunded: 'Reembolsado',
}
const payColor: Record<PaymentStatus, string> = {
  pending: 'text-yellow-600', approved: 'text-green-600',
  rejected: 'text-red-600',   refunded: 'text-slate-500',
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id }  = await params
  const order   = await adminGetOrderById(id)
  if (!order) notFound()

  return (
    <div>
      {/* Cabeçalho */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/orders" className="text-slate-400 hover:text-slate-600 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" strokeWidth="2"
               strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 19-7-7 7-7" /><path d="M19 12H5" />
          </svg>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              Pedido #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold
                              ${statusColor[order.status]}`}>
              {statusLabel[order.status]}
            </span>
          </div>
          <p className="text-slate-400 text-xs mt-0.5">
            {formatDateTime(order.created_at)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-5">

          {/* Itens */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Itens do pedido</h2>
            <ul className="space-y-3">
              {order.order_items.map(item => (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden
                                  bg-slate-100 shrink-0">
                    {item.product_image ? (
                      <Image src={item.product_image} alt={item.product_name}
                             fill sizes="48px" className="object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                             viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
                             className="text-slate-300">
                          <rect width="18" height="18" x="3" y="3" rx="2" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {item.product_name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatCurrency(item.unit_price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900 shrink-0">
                    {formatCurrency(item.total_price)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-100 mt-4 pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Frete</span>
                <span>{order.shipping_cost > 0 ? formatCurrency(order.shipping_cost) : 'Grátis'}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Desconto</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-900 pt-1
                              border-t border-slate-100">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </section>

          {/* Cliente */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Cliente</h2>
            <dl className="space-y-2 text-sm">
              {[
                ['Nome',     order.customer_name],
                ['E-mail',   order.user_email],
                ['Telefone', order.customer_phone ?? '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <dt className="text-slate-400 w-20 shrink-0">{label}</dt>
                  <dd className="text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Endereço */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Endereço de entrega</h2>
            <p className="text-sm text-slate-700">
              {order.shipping_street}, {order.shipping_number}
              {order.shipping_complement ? `, ${order.shipping_complement}` : ''}
            </p>
            <p className="text-sm text-slate-700">
              {order.shipping_neighborhood} — {order.shipping_city}/{order.shipping_state}
            </p>
            <p className="text-sm text-slate-500 mt-0.5">CEP {order.shipping_zip}</p>
          </section>
        </div>

        {/* Coluna lateral */}
        <div className="space-y-4">

          {/* Pagamento */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Pagamento</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-400">Método</dt>
                <dd className="font-medium text-slate-800">
                  {order.payment_method === 'pix' ? 'PIX' :
                   order.payment_method === 'credit_card' ? 'Crédito' : 'Débito'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Status</dt>
                <dd className={`font-semibold ${payColor[order.payment_status]}`}>
                  {payLabel[order.payment_status]}
                </dd>
              </div>
              {order.payment_id && (
                <div className="flex justify-between">
                  <dt className="text-slate-400">ID MP</dt>
                  <dd className="font-mono text-xs text-slate-600 truncate max-w-[100px]">
                    {order.payment_id}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Atualizar status */}
          <OrderStatusUpdater orderId={order.id} currentStatus={order.status} />
        </div>
      </div>
    </div>
  )
}
