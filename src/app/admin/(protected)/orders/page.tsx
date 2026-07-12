import type { Metadata } from 'next'
import Link from 'next/link'
import { adminGetOrders } from '@/lib/admin/queries'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import type { OrderStatus, PaymentStatus } from '@/types'

export const metadata: Metadata = { title: 'Pedidos — Admin' }

const statusLabel: Record<OrderStatus, string> = {
  pending:    'Pendente',
  paid:       'Pago',
  processing: 'Processando',
  shipped:    'Enviado',
  delivered:  'Entregue',
  cancelled:  'Cancelado',
}

const statusColor: Record<OrderStatus, string> = {
  pending:    'bg-yellow-100 text-yellow-700',
  paid:       'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
}

const paymentStatusLabel: Record<PaymentStatus, string> = {
  pending:  'Pendente',
  approved: 'Aprovado',
  rejected: 'Recusado',
  refunded: 'Reembolsado',
}

const paymentStatusColor: Record<PaymentStatus, string> = {
  pending:  'text-yellow-600',
  approved: 'text-green-600',
  rejected: 'text-red-600',
  refunded: 'text-slate-500',
}

export default async function AdminOrdersPage() {
  const orders = await adminGetOrders()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pedidos</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'} no total
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <p className="text-slate-500 text-sm">Nenhum pedido ainda.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {['Pedido', 'Cliente', 'Total', 'Pagamento', 'Status', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold
                                         text-slate-500 uppercase tracking-wider
                                         last:text-right">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-slate-600 font-medium">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {formatDateTime(order.created_at)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 truncate max-w-[160px]">
                      {order.customer_name}
                    </p>
                    <p className="text-xs text-slate-400 truncate max-w-[160px]">
                      {order.user_email}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${paymentStatusColor[order.payment_status]}`}>
                      {paymentStatusLabel[order.payment_status]}
                    </span>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {order.payment_method === 'pix' ? 'PIX' :
                       order.payment_method === 'credit_card' ? 'Crédito' : 'Débito'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full
                                     text-xs font-medium ${statusColor[order.status]}`}>
                      {statusLabel[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700
                                 transition-colors"
                    >
                      Ver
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
