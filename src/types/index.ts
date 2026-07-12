// ============================================================
// DATABASE — espelha exatamente o schema do Supabase
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row:    Category
        Insert: CategoryInsert
        Update: CategoryUpdate
      }
      products: {
        Row:    Product
        Insert: ProductInsert
        Update: ProductUpdate
      }
      product_images: {
        Row:    ProductImage
        Insert: ProductImageInsert
        Update: ProductImageUpdate
      }
      orders: {
        Row:    Order
        Insert: OrderInsert
        Update: OrderUpdate
      }
      order_items: {
        Row:    OrderItem
        Insert: OrderItemInsert
        Update: OrderItemUpdate
      }
    }
    Views:     Record<string, never>
    Functions: Record<string, never>
    Enums: {
      order_status:   OrderStatus
      payment_method: PaymentMethod
      payment_status: PaymentStatus
    }
  }
}

// ============================================================
// ENUMS
// ============================================================

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentMethod = 'pix' | 'credit_card' | 'debit_card'

export type PaymentStatus = 'pending' | 'approved' | 'rejected' | 'refunded'

// ============================================================
// CATEGORY
// ============================================================

export interface Category {
  id:         string
  name:       string
  slug:       string
  description: string | null
  image_url:  string | null
  created_at: string
  updated_at: string
}

export type CategoryInsert = Omit<Category, 'id' | 'created_at' | 'updated_at'>
export type CategoryUpdate = Partial<CategoryInsert>

// ============================================================
// PRODUCT
// ============================================================

export interface Product {
  id:           string
  category_id:  string | null
  name:         string
  slug:         string
  description:  string | null
  price:        number
  compare_price: number | null
  cost_price:   number | null
  sku:          string | null
  stock:        number
  images:       string[]
  is_active:    boolean
  is_featured:  boolean
  weight:       number | null
  created_at:   string
  updated_at:   string
}

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'updated_at'>
export type ProductUpdate = Partial<ProductInsert>

export interface ProductWithCategory extends Product {
  category: Category | null
}

export interface ProductWithImages extends Product {
  product_images: ProductImage[]
}

// ============================================================
// PRODUCT IMAGE
// ============================================================

export interface ProductImage {
  id:         string
  product_id: string
  url:        string
  alt:        string | null
  position:   number
  created_at: string
}

export type ProductImageInsert = Omit<ProductImage, 'id' | 'created_at'>
export type ProductImageUpdate = Partial<ProductImageInsert>

// ============================================================
// ORDER
// ============================================================

export interface Order {
  id:                    string
  user_email:            string
  customer_name:         string
  customer_phone:        string | null
  // Endereço
  shipping_street:       string
  shipping_number:       string
  shipping_complement:   string | null
  shipping_neighborhood: string
  shipping_city:         string
  shipping_state:        string
  shipping_zip:          string
  // Valores
  subtotal:              number
  shipping_cost:         number
  discount:              number
  total:                 number
  // Pagamento
  payment_method:        PaymentMethod
  payment_status:        PaymentStatus
  payment_id:            string | null
  pix_qr_code:           string | null
  pix_qr_code_base64:    string | null
  // Status
  status:                OrderStatus
  notes:                 string | null
  created_at:            string
  updated_at:            string
}

export type OrderInsert = Omit<Order, 'id' | 'created_at' | 'updated_at'>
export type OrderUpdate = Partial<OrderInsert>

export interface OrderWithItems extends Order {
  order_items: OrderItemWithProduct[]
}

// ============================================================
// ORDER ITEM
// ============================================================

export interface OrderItem {
  id:            string
  order_id:      string
  product_id:    string
  product_name:  string
  product_image: string | null
  quantity:      number
  unit_price:    number
  total_price:   number
  created_at:    string
}

export type OrderItemInsert = Omit<OrderItem, 'id' | 'created_at'>
export type OrderItemUpdate = Partial<OrderItemInsert>

export interface OrderItemWithProduct extends OrderItem {
  product: Product | null
}

// ============================================================
// CART (client-side only, não salvo no banco)
// ============================================================

export interface CartItem {
  product:  Product
  quantity: number
}

export interface Cart {
  items:    CartItem[]
  subtotal: number
  total:    number
}

// ============================================================
// CHECKOUT
// ============================================================

export interface CheckoutFormData {
  // Cliente
  customer_name:  string
  customer_email: string
  customer_phone: string
  // Endereço
  shipping_zip:          string
  shipping_street:       string
  shipping_number:       string
  shipping_complement?:  string
  shipping_neighborhood: string
  shipping_city:         string
  shipping_state:        string
  // Pagamento
  payment_method: PaymentMethod
  // Cartão (opcional)
  card_number?:   string
  card_name?:     string
  card_expiry?:   string
  card_cvv?:      string
}

// ============================================================
// API RESPONSES
// ============================================================

export interface ApiResponse<T = unknown> {
  data:    T | null
  error:   string | null
  success: boolean
}

export interface PaginatedResponse<T> {
  data:       T[]
  total:      number
  page:       number
  per_page:   number
  total_pages: number
}

// ============================================================
// MERCADO PAGO
// ============================================================

export interface MercadoPagoPixResponse {
  id:                   string
  status:               string
  status_detail:        string
  transaction_amount:   number
  point_of_interaction: {
    transaction_data: {
      qr_code:        string
      qr_code_base64: string
      ticket_url:     string
    }
  }
}

export interface MercadoPagoWebhookData {
  action: string
  api_version: string
  data: { id: string }
  date_created: string
  id: string
  live_mode: boolean
  type: string
  user_id: string
}

// ============================================================
// ADMIN
// ============================================================

export interface AdminUser {
  id:         string
  email:      string
  created_at: string
}

export interface DashboardStats {
  total_orders:    number
  total_revenue:   number
  total_products:  number
  pending_orders:  number
  orders_today:    number
  revenue_today:   number
}

// ============================================================
// UI / MISC
// ============================================================

export interface SelectOption {
  label: string
  value: string
}

export interface FilterState {
  category_id?: string
  min_price?:   number
  max_price?:   number
  search?:      string
  sort?:        'price_asc' | 'price_desc' | 'name_asc' | 'newest'
  page?:        number
}
