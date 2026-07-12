import { NextResponse, type NextRequest } from 'next/server'
import { checkoutSchema }   from '@/lib/checkout/schema'
import { createOrder }      from '@/lib/supabase/orders'
import {
  createPixPayment,
  createCardPayment,
  mapPaymentStatus,
} from '@/lib/mercadopago'
import { updateOrderPaymentStatus } from '@/lib/supabase/orders'
import type { CartItem, OrderInsert, OrderItemInsert } from '@/types'

export async function POST(request: NextRequest) {
  try {
    // ── 1. Parse e validação do body ──────────────────────────────────────────
    let body: { form: unknown; items: CartItem[]; subtotal: number }
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Body inválido.' },
        { status: 400 }
      )
    }

    const parsed = checkoutSchema.safeParse(body.form)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados do formulário inválidos.', issues: parsed.error.flatten() },
        { status: 422 }
      )
    }

    const form  = parsed.data
    const items = body.items as CartItem[]

    if (!items?.length) {
      return NextResponse.json(
        { error: 'Carrinho vazio.' },
        { status: 400 }
      )
    }

    // ── 2. Calcula total ──────────────────────────────────────────────────────
    const subtotal = items.reduce(
      (sum, { product, quantity }) => sum + product.price * quantity,
      0
    )
    const total = subtotal // frete = 0 por enquanto

    // ── 3. Monta payload do pedido ────────────────────────────────────────────
    const orderInsert: OrderInsert = {
      user_email:            form.customer_email,
      customer_name:         form.customer_name,
      customer_phone:        form.customer_phone,
      shipping_street:       form.shipping_street,
      shipping_number:       form.shipping_number,
      shipping_complement:   form.shipping_complement ?? null,
      shipping_neighborhood: form.shipping_neighborhood,
      shipping_city:         form.shipping_city,
      shipping_state:        form.shipping_state,
      shipping_zip:          form.shipping_zip,
      subtotal,
      shipping_cost:         0,
      discount:              0,
      total,
      payment_method:        form.payment_method,
      payment_status:        'pending',
      payment_id:            null,
      pix_qr_code:           null,
      pix_qr_code_base64:    null,
      status:                'pending',
      notes:                 null,
    }

    const orderItems: Omit<OrderItemInsert, 'order_id'>[] = items.map(
      ({ product, quantity }) => ({
        product_id:    product.id,
        product_name:  product.name,
        product_image: product.images?.[0] ?? null,
        quantity,
        unit_price:    product.price,
        total_price:   product.price * quantity,
      })
    )

    // ── 4. Cria pedido no Supabase ────────────────────────────────────────────
    const order = await createOrder({ order: orderInsert, items: orderItems })

    // ── 5. Inicia pagamento no Mercado Pago ───────────────────────────────────
    if (form.payment_method === 'pix') {
      const pix = await createPixPayment(form, items, total, order.id)

      // Salva QR code e payment_id no pedido imediatamente
      await updateOrderPaymentStatus(order.id, {
        payment_id:         pix.payment_id,
        payment_status:     'pending',
        order_status:       'pending',
        pix_qr_code:        pix.qr_code,
        pix_qr_code_base64: pix.qr_code_base64,
      })

      return NextResponse.json({
        success:        true,
        order_id:       order.id,
        payment_method: 'pix',
        pix: {
          qr_code:        pix.qr_code,
          qr_code_base64: pix.qr_code_base64,
          ticket_url:     pix.ticket_url,
        },
      })
    }

    // Cartão — requer card_token gerado pelo SDK JS do MP no front
    // Por ora retornamos o order_id para o front processar com o token
    if (
      form.payment_method === 'credit_card' ||
      form.payment_method === 'debit_card'
    ) {
      // O token do cartão vem do campo card_token (gerado no front via MP.js)
      const cardToken = (body as Record<string, unknown>).card_token as string | undefined

      if (!cardToken) {
        // Sem token: retorna order criado e aguarda tokenização no front
        return NextResponse.json({
          success:        true,
          order_id:       order.id,
          payment_method: form.payment_method,
          requires_token: true,
        })
      }

      const card = await createCardPayment(form, items, total, order.id, cardToken)
      const { payment_status, order_status } = mapPaymentStatus(card.status)

      await updateOrderPaymentStatus(order.id, {
        payment_id:     card.payment_id,
        payment_status,
        order_status,
      })

      return NextResponse.json({
        success:        true,
        order_id:       order.id,
        payment_method: form.payment_method,
        payment_status: card.status,
      })
    }

    return NextResponse.json(
      { error: 'Método de pagamento inválido.' },
      { status: 400 }
    )

  } catch (err) {
    console.error('[POST /api/checkout]', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Erro interno.' },
      { status: 500 }
    )
  }
}
