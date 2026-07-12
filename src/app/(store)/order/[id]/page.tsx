import type { Metadata } from 'next'
import { notFound }      from 'next/navigation'
import Link              from 'next/link'
import Image             from 'next/image'
import { getOrderById }  from '@/lib/supabase/orders'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import { PixCopyButton } from '@/components/checkout/PixCopyButton'
import { OrderStatusPoller } from '@/components/checkout/OrderStatusPoller'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Pedido #${id.slice(0, 8).toUpperCase()}` }
}

export default async function OrderPage({ params }: PageProps) {
  const { id }  = await params
  const order   = await getOrderById(id)

  if (!order) notFound()

  const isPix      = order.payment_method === 'pix'
  const isApproved = order.payment_status === 'approved'
  const isRejected = order.payment_status === 'rejected'
  const isPending  = order.payment_status === 'pending'

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12">

      {/* ── Status principal ── */}
      <div className="text-center mb-8">
        {isApproved && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center
                            justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                   className="text-green-600">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Pagamento confirmado!</h1>
            <p className="text-slate-500 mt-1">
              Seu pedido foi recebido e está sendo processado.
            </p>
          </>
        )}

        {isPending && isPix && (
          <>
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center
                            justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                   className="text-blue-600">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Aguardando pagamento PIX</h1>
            <p className="text-slate-500 mt-1">
              Escaneie o QR code ou use o código copia e cola para pagar.
            </p>
            {/* Polling para atualizar quando o PIX for pago */}
            <OrderStatusPoller orderId={id} currentStatus="pending" />
          </>
        )}

        {isPending && !isPix && (
          <>
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center
                            justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                   className="text-yellow-600">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Pedido em análise</h1>
            <p className="text-slate-500 mt-1">
              Seu pagamento está sendo processado. Em breve você receberá a confirmação.
            </p>
          </>
        )}

        {isRejected && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center
                            justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
                   viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                   className="text-red-600">
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6" /><path d="m9 9 6 6" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Pagamento recusado</h1>
            <p className="text-slate-500 mt-1">
              Não foi possível processar seu pagamento. Tente novamente com outro método.
            </p>
            <Link
              href="/checkout"
              className="mt-4 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700
                         text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
            >
              Tentar novamente
            </Link>
          </>
        )}
      </div>

      {/* ── QR Code PIX ── */}
      {isPix && isPending && order.pix_qr_code && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6 text-center">
          <p className="text-sm font-semibold text-slate-700 mb-4">QR Code PIX</p>

          {/* QR como imagem base64 */}
          {order.pix_qr_code_base64 && (
            <div className="flex justify-center mb-4">
              <div className="border-4 border-slate-100 rounded-xl p-2 inline-block">
                <Image
                  src={`data:image/png;base64,${order.pix_qr_code_base64}`}
                  alt="QR Code PIX"
                  width={200}
                  height={200}
                  className="block"
                />
              </div>
            </div>
          )}

          {/* Copia e cola */}
          <div className="mt-4">
            <p className="text-xs text-slate-500 mb-2">Ou use o código copia e cola:</p>
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200
                            rounded-lg p-3">
              <code className="text-xs text-slate-700 break-all flex-1 text-left">
                {order.pix_qr_code}
              </code>
              <PixCopyButton code={order.pix_qr_code} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4">
            O pagamento PIX expira em 30 minutos.
          </p>
        </div>
      )}

      {/* ── Resumo do pedido ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Resumo do pedido</h2>
          <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
            #{order.id.slice(0, 8).toUpperCase()}
          </span>
        </div>

        {/* Itens */}
        <ul className="space-y-3 mb-4">
          {order.order_items.map(item => (
            <li key={item.id} className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                {item.product_image ? (
                  <Image
                    src={item.product_image}
                    alt={item.product_name}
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
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">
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

        {/* Totais */}
        <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Frete</span>
            <span>{order.shipping_cost > 0 ? formatCurrency(order.shipping_cost) : 'Grátis'}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-900 pt-1
                          border-t border-slate-100">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {/* ── Informações do cliente ── */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Dados de entrega</h2>
        <dl className="space-y-1.5 text-sm">
          <div className="flex gap-2">
            <dt className="text-slate-500 w-24 shrink-0">Nome</dt>
            <dd className="text-slate-800">{order.customer_name}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-slate-500 w-24 shrink-0">E-mail</dt>
            <dd className="text-slate-800">{order.user_email}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-slate-500 w-24 shrink-0">Endereço</dt>
            <dd className="text-slate-800">
              {order.shipping_street}, {order.shipping_number}
              {order.shipping_complement ? `, ${order.shipping_complement}` : ''} —{' '}
              {order.shipping_neighborhood}, {order.shipping_city}/{order.shipping_state} —{' '}
              CEP {order.shipping_zip}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-slate-500 w-24 shrink-0">Data</dt>
            <dd className="text-slate-800">{formatDateTime(order.created_at)}</dd>
          </div>
        </dl>
      </div>

      {/* ── Ações ── */}
      {!isRejected && (
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="flex-1 flex items-center justify-center gap-2 border border-slate-200
                       text-slate-700 hover:bg-slate-50 font-medium text-sm
                       px-4 py-3 rounded-xl transition-colors"
          >
            ← Voltar à loja
          </Link>
          <Link
            href="/catalog"
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600
                       hover:bg-blue-700 text-white font-medium text-sm
                       px-4 py-3 rounded-xl transition-colors"
          >
            Continuar comprando
          </Link>
        </div>
      )}
    </div>
  )
}
