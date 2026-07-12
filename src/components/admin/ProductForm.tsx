'use client'

import { useState, useRef } from 'react'
import { useRouter }        from 'next/navigation'
import Image                from 'next/image'
import { cn, formatCurrency } from '@/lib/utils'
import type { Product, Category } from '@/types'

interface ProductFormProps {
  product?:   Product & { category: Category | null }
  categories: Category[]
}

interface FormState {
  name:          string
  description:   string
  price:         string
  compare_price: string
  cost_price:    string
  sku:           string
  stock:         string
  category_id:   string
  is_active:     boolean
  is_featured:   boolean
  weight:        string
}

export function ProductForm({ product, categories }: ProductFormProps) {
  const router    = useRouter()
  const isEditing = !!product
  const fileRef   = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<FormState>({
    name:          product?.name          ?? '',
    description:   product?.description   ?? '',
    price:         product?.price         ? String(product.price)         : '',
    compare_price: product?.compare_price ? String(product.compare_price) : '',
    cost_price:    product?.cost_price    ? String(product.cost_price)    : '',
    sku:           product?.sku           ?? '',
    stock:         product?.stock         ? String(product.stock)         : '0',
    category_id:   product?.category_id   ?? '',
    is_active:     product?.is_active     ?? true,
    is_featured:   product?.is_featured   ?? false,
    weight:        product?.weight        ? String(product.weight)        : '',
  })

  const [images,       setImages]       = useState<string[]>(product?.images ?? [])
  const [uploading,    setUploading]    = useState(false)
  const [saving,       setSaving]       = useState(false)
  const [error,        setError]        = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  // ── Upload de imagens ────────────────────────────────────────────────────────

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    if (!product?.id) {
      setError('Salve o produto primeiro antes de adicionar imagens.')
      return
    }

    setUploading(true)
    setError(null)

    try {
      const uploaded: string[] = []
      for (const file of files) {
        const fd = new FormData()
        fd.append('file',       file)
        fd.append('product_id', product.id)

        const res  = await fetch('/api/admin/products/upload', { method: 'POST', body: fd })
        const data = await res.json()

        if (!res.ok) throw new Error(data.error ?? 'Erro no upload.')
        uploaded.push(data.url)
      }

      const newImages = [...images, ...uploaded]
      setImages(newImages)

      // Salva URLs no produto
      await fetch(`/api/admin/products/${product.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ images: newImages }),
      })
    } catch (err) {
      setError(String(err))
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function removeImage(url: string) {
    const newImages = images.filter(i => i !== url)
    setImages(newImages)

    if (product?.id) {
      await fetch(`/api/admin/products/${product.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ images: newImages }),
      })
    }
  }

  // ── Salvar produto ───────────────────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const body = {
      name:          form.name.trim(),
      description:   form.description.trim() || null,
      price:         parseFloat(form.price),
      compare_price: form.compare_price ? parseFloat(form.compare_price) : null,
      cost_price:    form.cost_price    ? parseFloat(form.cost_price)    : null,
      sku:           form.sku.trim() || null,
      stock:         parseInt(form.stock) || 0,
      category_id:   form.category_id || null,
      is_active:     form.is_active,
      is_featured:   form.is_featured,
      weight:        form.weight ? parseFloat(form.weight) : null,
      images,
    }

    try {
      let res: Response

      if (isEditing) {
        res = await fetch(`/api/admin/products/${product.id}`, {
          method:  'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(body),
        })
      } else {
        res = await fetch('/api/admin/products', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(body),
        })
      }

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erro ao salvar.')

      router.push('/admin/products')
      router.refresh()
    } catch (err) {
      setError(String(err))
    } finally {
      setSaving(false)
    }
  }

  // ── Excluir produto ──────────────────────────────────────────────────────────

  async function handleDelete() {
    if (!product?.id) return
    setSaving(true)

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao excluir.')
      router.push('/admin/products')
      router.refresh()
    } catch (err) {
      setError(String(err))
      setSaving(false)
    }
  }

  // ── UI helpers ────────────────────────────────────────────────────────────────

  const inputCls = cn(
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5',
    'text-sm text-slate-900 placeholder:text-slate-400',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
    'disabled:opacity-50 transition-colors'
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* Erro global */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200
                        px-4 py-3 text-sm text-red-700">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="mt-0.5 shrink-0">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* ── Coluna principal ── */}
        <div className="lg:col-span-2 space-y-6">

          {/* Informações básicas */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">
              Informações básicas
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nome <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Nome do produto"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Descrição
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  placeholder="Descrição detalhada do produto…"
                  className={cn(inputCls, 'resize-none')}
                />
              </div>
            </div>
          </section>

          {/* Preços */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Preços</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Preço de venda <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    R$
                  </span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={e => set('price', e.target.value)}
                    placeholder="0,00"
                    className={cn(inputCls, 'pl-8')}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Preço original (riscado)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    R$
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.compare_price}
                    onChange={e => set('compare_price', e.target.value)}
                    placeholder="0,00"
                    className={cn(inputCls, 'pl-8')}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Custo
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    R$
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.cost_price}
                    onChange={e => set('cost_price', e.target.value)}
                    placeholder="0,00"
                    className={cn(inputCls, 'pl-8')}
                  />
                </div>
              </div>
            </div>
            {form.price && form.cost_price && (
              <p className="text-xs text-green-600 mt-2">
                Margem: {(
                  ((parseFloat(form.price) - parseFloat(form.cost_price)) /
                    parseFloat(form.price)) * 100
                ).toFixed(1)}%
                {' '}({formatCurrency(parseFloat(form.price) - parseFloat(form.cost_price))})
              </p>
            )}
          </section>

          {/* Estoque */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Estoque</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Quantidade em estoque
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={e => set('stock', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">SKU</label>
                <input
                  value={form.sku}
                  onChange={e => set('sku', e.target.value)}
                  placeholder="ABC-123"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={form.weight}
                  onChange={e => set('weight', e.target.value)}
                  placeholder="0.500"
                  className={inputCls}
                />
              </div>
            </div>
          </section>

          {/* Imagens */}
          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-700">Imagens</h2>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || !isEditing}
                className="flex items-center gap-1.5 text-xs font-medium text-blue-600
                           hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                           transition-colors"
              >
                {uploading ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg"
                         fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10"
                        stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Enviando…
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
                         viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" x2="12" y1="3" y2="15" />
                    </svg>
                    Adicionar imagens
                  </>
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>

            {!isEditing && (
              <p className="text-xs text-slate-400 mb-3">
                Salve o produto primeiro para adicionar imagens.
              </p>
            )}

            {images.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {images.map((url, idx) => (
                  <div key={url} className="relative group aspect-square rounded-lg
                                            overflow-hidden bg-slate-100">
                    <Image
                      src={url}
                      alt={`Imagem ${idx + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1 left-1 text-[10px] font-bold
                                       bg-blue-600 text-white px-1.5 py-0.5 rounded">
                        Principal
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white
                                 rounded-full flex items-center justify-center
                                 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"
                           viewBox="0 0 24 24" fill="none" stroke="currentColor"
                           strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-xl
                              py-10 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"
                     viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
                     className="text-slate-300 mx-auto mb-2">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
                <p className="text-xs text-slate-400">Nenhuma imagem adicionada</p>
              </div>
            )}
          </section>
        </div>

        {/* ── Coluna lateral ── */}
        <div className="space-y-4">

          {/* Status */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Status</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={e => set('is_active', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600
                             focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-slate-700">Produto ativo</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={e => set('is_featured', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600
                             focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm text-slate-700">Destaque na home</span>
              </label>
            </div>
          </section>

          {/* Categoria */}
          <section className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">Categoria</h2>
            <select
              value={form.category_id}
              onChange={e => set('category_id', e.target.value)}
              className={inputCls}
            >
              <option value="">Sem categoria</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </section>

          {/* Ações */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2
                         bg-blue-600 hover:bg-blue-700 text-white font-semibold
                         text-sm rounded-lg px-4 py-2.5 transition-colors
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg"
                       fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10"
                      stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Salvando…
                </>
              ) : isEditing ? 'Salvar alterações' : 'Criar produto'}
            </button>

            <button
              type="button"
              onClick={() => router.back()}
              className="w-full text-sm text-slate-500 hover:text-slate-700
                         py-2 transition-colors"
            >
              Cancelar
            </button>

            {isEditing && (
              <div className="pt-3 border-t border-slate-100">
                {!deleteConfirm ? (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(true)}
                    className="w-full text-sm text-red-500 hover:text-red-700
                               py-2 transition-colors"
                  >
                    Excluir produto
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-red-600 text-center font-medium">
                      Confirmar exclusão?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={saving}
                        className="flex-1 text-xs bg-red-500 hover:bg-red-600 text-white
                                   rounded-lg py-2 font-medium transition-colors
                                   disabled:opacity-60"
                      >
                        Excluir
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirm(false)}
                        className="flex-1 text-xs border border-slate-200 text-slate-600
                                   hover:bg-slate-50 rounded-lg py-2 font-medium transition-colors"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </form>
  )
}
