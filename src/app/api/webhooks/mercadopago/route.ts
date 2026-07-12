import { NextResponse, type NextRequest } from 'next/server'
import { getPaymentById, mapPaymentStatus } from '@/lib/mercadopago'
import {
  getOrderByPaymentId,
  updateOrderPaymentStatus,
} from '@/lib/supabase/orders'
import { createAdminClient } from '@/lib/supabase/admin'

// ── Valida assinatura HMAC do Mercado Pago ────────────────────────────────────

async function validateSignature(request: NextRequest): Promise<boolean> {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET
  if (!secret) {
    console.warn('[Webhook] MERCADOPAGO_WEBHOOK_SECRET não configurado — pulando validação.')
    return true // em dev sem secret configurado, permite passar
  }

  const xSignature  = request.headers.get('x-signature')
  const xRequestId  = request.headers.get('x-request-id')
  const urlParams   = new URL(request.url)
  const dataId      = urlParams.searchParams.get('data.id')

  if (!xSignature || !xRequestId) return false

  // Extrai ts e v1 do header x-signature
  const parts: Record<string, string> = {}
  xSignature.split(',').forEach(part => {
    const [k, v] = part.trim().split('=')
    if (k && v) parts[k] = v
  })

  const { ts, v1 } = parts
  if (!ts || !v1) return false

  // Monta o manifest para validar
  const manifest = `id:${dataId ?? ''};request-id:${xRequestId};ts:${ts};`

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )

  const signatureBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(manifest)
  )

  const computed = Array.from(new Uint8Array(signatureBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')

  return computed === v1
}

// ── Handler principal ─────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // 1. Valida assinatura
    const isValid = await validateSignature(request)
    if (!isValid) {
      console.warn('[Webhook] Assinatura inválida.')
      return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 })
    }

    // 2. Parse do body
    const body = await request.json()
    console.log('[Webhook] Recebido:', JSON.stringify(body))

    // 3. Processa apenas eventos de pagamento
    if (body.type !== 'payment') {
      return NextResponse.json({ received: true }, { status: 200 })
    }

    const paymentId = String(body.data?.id)
    if (!paymentId) {
      return NextResponse.json({ error: 'Payment ID ausente.' }, { status: 400 })
    }

    // 4. Busca dados do pagamento na API do Mercado Pago
    const mpPayment = await getPaymentById(paymentId)
    if (!mpPayment) {
      console.error('[Webhook] Pagamento não encontrado no MP:', paymentId)
      return NextResponse.json({ error: 'Pagamento não encontrado.' }, { status: 404 })
    }

    const mpStatus  = mpPayment.status ?? 'pending'
    const orderId   = mpPayment.metadata?.order_id as string | undefined

    console.log('[Webhook] Payment:', paymentId, '| Status:', mpStatus, '| Order:', orderId)

    // 5. Encontra o pedido no banco
    let order = orderId ? null : await getOrderByPaymentId(paymentId)

    if (orderId) {
      // Atualiza diretamente pelo order_id do metadata
      const { payment_status, order_status } = mapPaymentStatus(mpStatus)
      await updateOrderPaymentStatus(orderId, {
        payment_id:     paymentId,
        payment_status,
        order_status,
      })
    } else if (order) {
      const { payment_status, order_status } = mapPaymentStatus(mpStatus)
      await updateOrderPaymentStatus(order.id, {
        payment_id:     paymentId,
        payment_status,
        order_status,
      })
    } else {
      console.warn('[Webhook] Pedido não encontrado para payment_id:', paymentId)
    }

    // 6. Decrementa estoque se aprovado
    if (mpStatus === 'approved' && orderId) {
      const supabase = createAdminClient()

      // Busca itens do pedido
      const { data: items } = await supabase
        .from('order_items')
        .select('product_id, quantity')
        .eq('order_id', orderId)

      if (items?.length) {
        // Decrementa estoque de cada produto
        await Promise.allSettled(
          items.map(async item => {
            const { data: product } = await supabase
              .from('products')
              .select('stock')
              .eq('id', item.product_id)
              .single()

            if (product) {
              const newStock = Math.max(0, product.stock - item.quantity)
              await supabase
                .from('products')
                .update({ stock: newStock })
                .eq('id', item.product_id)
            }
          })
        )
      }
    }

    return NextResponse.json({ received: true }, { status: 200 })

  } catch (err) {
    console.error('[Webhook] Erro:', err)
    // Retorna 200 para evitar reenvios infinitos do MP
    return NextResponse.json({ received: true, error: String(err) }, { status: 200 })
  }
}
