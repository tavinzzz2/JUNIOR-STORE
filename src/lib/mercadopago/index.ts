import MercadoPagoSDK, { Payment } from 'mercadopago'
import type { CheckoutSchema }     from '@/lib/checkout/schema'
import type { CartItem }           from '@/types'

// ── Inicialização ─────────────────────────────────────────────────────────────

function getClient() {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN
  if (!token) {
    throw new Error('[MercadoPago] MERCADOPAGO_ACCESS_TOKEN não configurado.')
  }
  return new MercadoPagoSDK({ accessToken: token })
}

// ── Tipos de retorno ──────────────────────────────────────────────────────────

export interface PixPaymentResult {
  payment_id:         string
  status:             string
  status_detail:      string
  qr_code:            string
  qr_code_base64:     string
  ticket_url:         string
}

export interface CardPaymentResult {
  payment_id:    string
  status:        string
  status_detail: string
}

// ── Criar pagamento PIX ───────────────────────────────────────────────────────

export async function createPixPayment(
  form:     CheckoutSchema,
  items:    CartItem[],
  total:    number,
  orderId:  string
): Promise<PixPaymentResult> {
  const client  = getClient()
  const payment = new Payment(client)

  const body = {
    transaction_amount: Number(total.toFixed(2)),
    description:        `Pedido #${orderId.slice(0, 8).toUpperCase()} — Junior Store`,
    payment_method_id:  'pix',
    payer: {
      email:      form.customer_email,
      first_name: form.customer_name.split(' ')[0],
      last_name:  form.customer_name.split(' ').slice(1).join(' ') || '-',
    },
    notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
    // metadata para rastrear no webhook
    metadata: { order_id: orderId },
    // itens para conciliação
    additional_info: {
      items: items.map(({ product, quantity }) => ({
        id:          product.id,
        title:       product.name,
        quantity,
        unit_price:  Number(product.price.toFixed(2)),
      })),
    },
  }

  const result = await payment.create({ body })

  if (!result.id) {
    throw new Error('[MercadoPago] PIX: resposta sem ID de pagamento.')
  }

  const txData = result.point_of_interaction?.transaction_data

  if (!txData?.qr_code) {
    throw new Error('[MercadoPago] PIX: QR code não retornado.')
  }

  return {
    payment_id:     String(result.id),
    status:         result.status         ?? 'pending',
    status_detail:  result.status_detail  ?? '',
    qr_code:        txData.qr_code,
    qr_code_base64: txData.qr_code_base64 ?? '',
    ticket_url:     txData.ticket_url     ?? '',
  }
}

// ── Criar pagamento por cartão ────────────────────────────────────────────────

export async function createCardPayment(
  form:        CheckoutSchema,
  items:       CartItem[],
  total:       number,
  orderId:     string,
  cardToken:   string,
  installments: number = 1
): Promise<CardPaymentResult> {
  const client  = getClient()
  const payment = new Payment(client)

  // Parse validade MM/AA
  const [expMonth, expYear] = (form.card_expiry ?? '').split('/')
  const fullYear = expYear ? `20${expYear}` : ''

  const body = {
    transaction_amount:    Number(total.toFixed(2)),
    description:           `Pedido #${orderId.slice(0, 8).toUpperCase()} — Junior Store`,
    installments,
    payment_method_id:     form.payment_method === 'debit_card' ? undefined : undefined,
    token:                 cardToken,
    payer: {
      email:      form.customer_email,
      first_name: form.customer_name.split(' ')[0],
      last_name:  form.customer_name.split(' ').slice(1).join(' ') || '-',
      identification: { type: 'CPF', number: '' },
    },
    notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
    metadata: { order_id: orderId },
    additional_info: {
      items: items.map(({ product, quantity }) => ({
        id:         product.id,
        title:      product.name,
        quantity,
        unit_price: Number(product.price.toFixed(2)),
      })),
      payer: {
        first_name: form.customer_name.split(' ')[0],
        last_name:  form.customer_name.split(' ').slice(1).join(' ') || '-',
        address: {
          zip_code:     form.shipping_zip,
          street_name:  form.shipping_street,
          street_number: form.shipping_number,
        },
      },
    },
    // Evita uso em produção sem card_token real
    ...(fullYear && { expiration_year: fullYear }),
    ...(expMonth  && { expiration_month: expMonth }),
  }

  const result = await payment.create({ body })

  if (!result.id) {
    throw new Error('[MercadoPago] Cartão: resposta sem ID de pagamento.')
  }

  return {
    payment_id:    String(result.id),
    status:        result.status        ?? 'pending',
    status_detail: result.status_detail ?? '',
  }
}

// ── Buscar pagamento por ID (usado no webhook) ────────────────────────────────

export async function getPaymentById(paymentId: string) {
  const client  = getClient()
  const payment = new Payment(client)
  return payment.get({ id: paymentId })
}

// ── Mapear status do MP para o banco ─────────────────────────────────────────

export function mapPaymentStatus(mpStatus: string): {
  payment_status: 'approved' | 'rejected' | 'refunded' | 'pending'
  order_status:   'paid' | 'cancelled' | 'pending'
} {
  switch (mpStatus) {
    case 'approved':
      return { payment_status: 'approved', order_status: 'paid' }
    case 'rejected':
    case 'cancelled':
      return { payment_status: 'rejected', order_status: 'cancelled' }
    case 'refunded':
    case 'charged_back':
      return { payment_status: 'refunded', order_status: 'cancelled' }
    default:
      return { payment_status: 'pending',  order_status: 'pending' }
  }
}
