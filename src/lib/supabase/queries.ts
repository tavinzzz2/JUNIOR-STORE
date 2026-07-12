import { createClient } from '@/lib/supabase/server'
import type { Product, Category, FilterState } from '@/types'

// ── Categorias ────────────────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('[getCategories]', error.message)
    return []
  }

  return data ?? []
}

// ── Produtos ──────────────────────────────────────────────────────────────────

export async function getProducts(filters: FilterState = {}): Promise<Product[]> {
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('*')
    .eq('is_active', true)

  // Filtro por categoria (via slug → join)
  if (filters.category_id) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', filters.category_id)
      .single()

    if (cat) {
      query = query.eq('category_id', cat.id)
    }
  }

  // Filtro por busca
  if (filters.search) {
    query = query.ilike('name', `%${filters.search}%`)
  }

  // Filtro por preço mínimo
  if (filters.min_price !== undefined) {
    query = query.gte('price', filters.min_price)
  }

  // Filtro por preço máximo
  if (filters.max_price !== undefined) {
    query = query.lte('price', filters.max_price)
  }

  // Ordenação
  switch (filters.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true })
      break
    case 'price_desc':
      query = query.order('price', { ascending: false })
      break
    case 'name_asc':
      query = query.order('name', { ascending: true })
      break
    default: // newest
      query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error('[getProducts]', error.message)
    return []
  }

  return data ?? []
}

// ── Produtos em destaque ──────────────────────────────────────────────────────

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('[getFeaturedProducts]', error.message)
    return []
  }

  return data ?? []
}

// ── Produto por slug ──────────────────────────────────────────────────────────

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (error) {
    console.error('[getProductBySlug]', error.message)
    return null
  }

  return data
}
