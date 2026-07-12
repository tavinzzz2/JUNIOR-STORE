import { createClient }      from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { slugify }           from '@/lib/utils'
import type {
  Product,
  ProductInsert,
  ProductUpdate,
  Category,
  Order,
  OrderWithItems,
  DashboardStats,
  OrderStatus,
} from '@/types'

// ══════════════════════════════════════════════════════════════════════════════
// PRODUTOS
// ══════════════════════════════════════════════════════════════════════════════

export async function adminGetProducts(): Promise<(Product & { category: Category | null })[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as (Product & { category: Category | null })[]
}

export async function adminGetProductById(
  id: string
): Promise<(Product & { category: Category | null }) | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('id', id)
    .single()

  if (error) return null
  return data as Product & { category: Category | null }
}

export async function adminCreateProduct(
  input: Omit<ProductInsert, 'slug'>
): Promise<Product> {
  const supabase = await createClient()

  // Gera slug único
  let slug    = slugify(input.name)
  let attempt = 0

  while (true) {
    const candidate = attempt === 0 ? slug : `${slug}-${attempt}`
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('slug', candidate)
      .maybeSingle()

    if (!existing) { slug = candidate; break }
    attempt++
  }

  const { data, error } = await supabase
    .from('products')
    .insert({ ...input, slug })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function adminUpdateProduct(
  id:    string,
  input: ProductUpdate
): Promise<Product> {
  const supabase = await createClient()

  // Regera slug se o nome mudou
  const update: ProductUpdate = { ...input }
  if (input.name) {
    update.slug = slugify(input.name)
  }

  const { data, error } = await supabase
    .from('products')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminToggleProductActive(
  id:       string,
  isActive: boolean
): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .update({ is_active: isActive })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

// ══════════════════════════════════════════════════════════════════════════════
// IMAGENS — Supabase Storage
// ══════════════════════════════════════════════════════════════════════════════

export async function uploadProductImage(
  file:      File,
  productId: string
): Promise<string> {
  const supabase = await createClient()

  const ext      = file.name.split('.').pop() ?? 'jpg'
  const filename = `${productId}/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('products')
    .upload(filename, file, { upsert: true })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from('products').getPublicUrl(filename)
  return data.publicUrl
}

export async function deleteProductImage(
  productId: string,
  url:       string
): Promise<void> {
  const supabase = await createClient()

  // Extrai o path do bucket a partir da URL pública
  const parts = url.split('/storage/v1/object/public/products/')
  if (parts.length < 2) return

  await supabase.storage.from('products').remove([parts[1]])
}

// ══════════════════════════════════════════════════════════════════════════════
// PEDIDOS
// ══════════════════════════════════════════════════════════════════════════════

export async function adminGetOrders(filters?: {
  status?:         OrderStatus
  payment_status?: string
  search?:         string
}): Promise<OrderWithItems[]> {
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select(`*, order_items(*, product:products(*))`)
    .order('created_at', { ascending: false })

  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.payment_status) {
    query = query.eq('payment_status', filters.payment_status)
  }
  if (filters?.search) {
    query = query.or(
      `customer_name.ilike.%${filters.search}%,user_email.ilike.%${filters.search}%`
    )
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []) as OrderWithItems[]
}

export async function adminGetOrderById(id: string): Promise<OrderWithItems | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`*, order_items(*, product:products(*))`)
    .eq('id', id)
    .single()

  if (error) return null
  return data as OrderWithItems
}

export async function adminUpdateOrderStatus(
  id:     string,
  status: OrderStatus
): Promise<void> {
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayISO = today.toISOString()

  const [
    { count: total_orders },
    { data: revenue_data },
    { count: total_products },
    { count: pending_orders },
    { count: orders_today },
    { data: revenue_today_data },
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true })
      .eq('payment_status', 'approved'),
    supabase.from('orders').select('total')
      .eq('payment_status', 'approved'),
    supabase.from('products').select('*', { count: 'exact', head: true })
      .eq('is_active', true),
    supabase.from('orders').select('*', { count: 'exact', head: true })
      .eq('status', 'pending'),
    supabase.from('orders').select('*', { count: 'exact', head: true })
      .gte('created_at', todayISO),
    supabase.from('orders').select('total')
      .eq('payment_status', 'approved')
      .gte('created_at', todayISO),
  ])

  const total_revenue   = (revenue_data ?? []).reduce((s, o) => s + (o.total ?? 0), 0)
  const revenue_today   = (revenue_today_data ?? []).reduce((s, o) => s + (o.total ?? 0), 0)

  return {
    total_orders:   total_orders   ?? 0,
    total_revenue,
    total_products: total_products ?? 0,
    pending_orders: pending_orders ?? 0,
    orders_today:   orders_today   ?? 0,
    revenue_today,
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// CATEGORIAS
// ══════════════════════════════════════════════════════════════════════════════

export async function adminGetCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}
