import { createClient }      from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type {
  Order,
  OrderInsert,
  OrderItemInsert,
  OrderWithItems,
} from '@/types'

// ── Criar pedido + itens ──────────────────────────────────────────────────────

export interface CreateOrderPayload {
  order: OrderInsert
  items: Omit<OrderItemInsert, 'order_id'>[]
}

export async function createOrder(
  payload: CreateOrderPayload
): Promise<Order> {
  const supabase = await createClient()

  // 1. Insere o pedido
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert(payload.order)
    .select()
    .single()

  if (orderError || !order) {
    throw new Error(`Falha ao criar pedido: ${orderError?.message}`)
  }

  // 2. Insere os itens com o order_id recém-gerado
  const items = payload.items.map(item => ({ ...item, order_id: order.id }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(items)

  if (itemsError) {
    // Limpa o pedido órfão
    await supabase.from('orders').delete().eq('id', order.id)
    throw new Error(`Falha ao criar itens: ${itemsError.message}`)
  }

  return order
}

// ── Buscar pedido completo (com itens) ────────────────────────────────────────

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        product:products (*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('[getOrderById]', error.message)
    return null
  }

  return data as OrderWithItems
}

// ── Atualizar status do pagamento (via webhook — usa admin client) ─────────────

export interface UpdatePaymentStatusPayload {
  payment_id:     string
  payment_status: 'approved' | 'rejected' | 'refunded' | 'pending'
  order_status:   'paid' | 'cancelled' | 'pending'
  pix_qr_code?:        string | null
  pix_qr_code_base64?: string | null
}

export async function updateOrderPaymentStatus(
  orderId: string,
  payload: UpdatePaymentStatusPayload
): Promise<void> {
  const supabase = createAdminClient()

  const { error } = await supabase
    .from('orders')
    .update({
      payment_id:         payload.payment_id,
      payment_status:     payload.payment_status,
      status:             payload.order_status,
      pix_qr_code:        payload.pix_qr_code        ?? null,
      pix_qr_code_base64: payload.pix_qr_code_base64 ?? null,
    })
    .eq('id', orderId)

  if (error) {
    throw new Error(`Falha ao atualizar pedido ${orderId}: ${error.message}`)
  }
}

// ── Buscar pedido por payment_id do Mercado Pago ──────────────────────────────

export async function getOrderByPaymentId(
  paymentId: string
): Promise<Order | null> {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('payment_id', paymentId)
    .single()

  if (error) {
    console.error('[getOrderByPaymentId]', error.message)
    return null
  }

  return data
}
