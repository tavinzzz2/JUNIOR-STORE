'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'
import { checkoutSchema, type CheckoutSchema } from '@/lib/checkout/schema'
import { cn } from '@/lib/utils'

// ── Sub-componentes inline ────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"
           viewBox="0 0 24 24" fill="none" stroke="currentColor"
           strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" x2="12" y1="8" y2="12" />
        <line x1="12" x2="12.01" y1="16" y2="16" />
      </svg>
      {message}
    </p>
  )
}

function Label({ htmlFor, children, required }: {
  htmlFor: string
  children: React.ReactNode
  required?: boolean
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 mb-1">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  )
}

function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5',
        'text-sm text-slate-900 placeholder:text-slate-400',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
        'disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed',
        'transition-colors',
        className
      )}
      {...props}
    />
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-base font-semibold text-slate-900 pb-2
                   border-b border-slate-200 mb-4">
      {children}
    </h2>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────

export function CheckoutForm() {
  const router   = useRouter()
  const items    = useCartStore(s => s.items)
  const subtotal = useCartStore(s => s.subtotal())

  const [cepLoading, setCepLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutSchema>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      payment_method: 'pix',
    },
  })

  const paymentMethod = watch('payment_method')

  // ── Auto-preenchimento via ViaCEP ──────────────────────────────────────────

  async function handleCepBlur(cep: string) {
    const digits = cep.replace(/\D/g, '')
    if (digits.length !== 8) return

    setCepLoading(true)
    try {
      const res  = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
      const data = await res.json()

      if (data.erro) {
        return
      }

      setValue('shipping_street',       data.logradouro ?? '', { shouldValidate: true })
      setValue('shipping_neighborhood', data.bairro     ?? '', { shouldValidate: true })
      setValue('shipping_city',         data.localidade ?? '', { shouldValidate: true })
      setValue('shipping_state',        data.uf         ?? '', { shouldValidate: true })
    } catch {
      // Falha silenciosa — usuário preenche manualmente
    } finally {
      setCepLoading(false)
    }
  }

  // ── Máscaras ───────────────────────────────────────────────────────────────

  function maskPhone(value: string) {
    return value.replace(/\D/g, '').slice(0, 11)
  }

  function maskCep(value: string) {
    return value.replace(/\D/g, '').slice(0, 8)
  }

  function maskCardNumber(value: string) {
    return value
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim()
  }

  function maskExpiry(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`
    return digits
  }

  function maskCvv(value: string) {
    return value.replace(/\D/g, '').slice(0, 4)
  }

  // ── Submit ─────────────────────────────────────────────────────────────────

  async function onSubmit(data: CheckoutSchema) {
    if (items.length === 0) return
    setSubmitError(null)

    try {
      const res = await fetch('/api/checkout', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ form: data, items, subtotal }),
      })

      const result = await res.json()

      if (!res.ok) {
        setSubmitError(result.error ?? 'Erro ao processar pedido.')
        return
      }

      router.push(`/order/${result.order_id}`)
    } catch {
      setSubmitError('Erro de conexão. Tente novamente.')
    }
  }

  // ── Carrinho vazio ─────────────────────────────────────────────────────────

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 mb-4">Seu carrinho está vazio.</p>
        <a href="/catalog" className="text-blue-600 hover:underline text-sm">
          Voltar ao catálogo
        </a>
      </div>
    )
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">

      {/* ── 1. Dados do cliente ── */}
      <section>
        <SectionTitle>Dados pessoais</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Nome */}
          <div className="sm:col-span-2">
            <Label htmlFor="customer_name" required>Nome completo</Label>
            <Input
              id="customer_name"
              placeholder="João da Silva"
              {...register('customer_name')}
            />
            <FieldError message={errors.customer_name?.message} />
          </div>

          {/* E-mail */}
          <div>
            <Label htmlFor="customer_email" required>E-mail</Label>
            <Input
              id="customer_email"
              type="email"
              placeholder="joao@email.com"
              {...register('customer_email')}
            />
            <FieldError message={errors.customer_email?.message} />
          </div>

          {/* Telefone */}
          <div>
            <Label htmlFor="customer_phone" required>Telefone (só números)</Label>
            <Input
              id="customer_phone"
              type="tel"
              placeholder="11999999999"
              maxLength={11}
              {...register('customer_phone', {
                onChange: e => {
                  e.target.value = maskPhone(e.target.value)
                },
              })}
            />
            <FieldError message={errors.customer_phone?.message} />
          </div>
        </div>
      </section>

      {/* ── 2. Endereço ── */}
      <section>
        <SectionTitle>Endereço de entrega</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* CEP */}
          <div>
            <Label htmlFor="shipping_zip" required>CEP</Label>
            <div className="relative">
              <Input
                id="shipping_zip"
                placeholder="00000000"
                maxLength={8}
                {...register('shipping_zip', {
                  onChange: e => {
                    e.target.value = maskCep(e.target.value)
                  },
                  onBlur: e => handleCepBlur(e.target.value),
                })}
              />
              {cepLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <svg className="animate-spin h-4 w-4 text-blue-500"
                       xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10"
                      stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              )}
            </div>
            <FieldError message={errors.shipping_zip?.message} />
          </div>

          {/* Número */}
          <div>
            <Label htmlFor="shipping_number" required>Número</Label>
            <Input
              id="shipping_number"
              placeholder="123"
              {...register('shipping_number')}
            />
            <FieldError message={errors.shipping_number?.message} />
          </div>

          {/* Rua */}
          <div className="sm:col-span-2">
            <Label htmlFor="shipping_street" required>Rua / Avenida</Label>
            <Input
              id="shipping_street"
              placeholder="Preenchido automaticamente pelo CEP"
              disabled={cepLoading}
              {...register('shipping_street')}
            />
            <FieldError message={errors.shipping_street?.message} />
          </div>

          {/* Complemento */}
          <div>
            <Label htmlFor="shipping_complement">Complemento</Label>
            <Input
              id="shipping_complement"
              placeholder="Apto, bloco, casa…"
              {...register('shipping_complement')}
            />
          </div>

          {/* Bairro */}
          <div>
            <Label htmlFor="shipping_neighborhood" required>Bairro</Label>
            <Input
              id="shipping_neighborhood"
              placeholder="Preenchido automaticamente"
              disabled={cepLoading}
              {...register('shipping_neighborhood')}
            />
            <FieldError message={errors.shipping_neighborhood?.message} />
          </div>

          {/* Cidade */}
          <div>
            <Label htmlFor="shipping_city" required>Cidade</Label>
            <Input
              id="shipping_city"
              placeholder="Preenchido automaticamente"
              disabled={cepLoading}
              {...register('shipping_city')}
            />
            <FieldError message={errors.shipping_city?.message} />
          </div>

          {/* Estado */}
          <div>
            <Label htmlFor="shipping_state" required>Estado (UF)</Label>
            <Input
              id="shipping_state"
              placeholder="SP"
              maxLength={2}
              className="uppercase"
              disabled={cepLoading}
              {...register('shipping_state', {
                onChange: e => {
                  e.target.value = e.target.value.toUpperCase()
                },
              })}
            />
            <FieldError message={errors.shipping_state?.message} />
          </div>
        </div>
      </section>

      {/* ── 3. Pagamento ── */}
      <section>
        <SectionTitle>Pagamento</SectionTitle>

        {/* Seleção do método */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          {([
            { value: 'pix',         label: 'PIX',               icon: 'pix'  },
            { value: 'credit_card', label: 'Cartão de crédito', icon: 'card' },
            { value: 'debit_card',  label: 'Cartão de débito',  icon: 'card' },
          ] as const).map(opt => (
            <label
              key={opt.value}
              className={cn(
                'flex items-center gap-3 rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors',
                paymentMethod === opt.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 hover:border-slate-300'
              )}
            >
              <input
                type="radio"
                value={opt.value}
                className="sr-only"
                {...register('payment_method')}
              />
              {opt.icon === 'pix' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                     viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                     className={paymentMethod === opt.value ? 'text-blue-600' : 'text-slate-400'}>
                  <path d="M4.5 12.5 8 16l3.5-3.5" />
                  <path d="M8 16v-8" />
                  <path d="m11.5 11.5 3.5 3.5 3.5-3.5" />
                  <path d="M15 8v8" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                     viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                     className={paymentMethod === opt.value ? 'text-blue-600' : 'text-slate-400'}>
                  <rect width="20" height="14" x="2" y="5" rx="2" />
                  <path d="M2 10h20" />
                </svg>
              )}
              <span className={cn(
                'text-sm font-medium',
                paymentMethod === opt.value ? 'text-blue-700' : 'text-slate-700'
              )}>
                {opt.label}
              </span>
            </label>
          ))}
        </div>

        {/* Campos do cartão */}
        {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50
                          rounded-xl border border-slate-200">

            {/* Número */}
            <div className="sm:col-span-2">
              <Label htmlFor="card_number" required>Número do cartão</Label>
              <Input
                id="card_number"
                placeholder="0000 0000 0000 0000"
                maxLength={19}
                {...register('card_number', {
                  onChange: e => {
                    e.target.value = maskCardNumber(e.target.value)
                  },
                })}
              />
              <FieldError message={errors.card_number?.message} />
            </div>

            {/* Nome no cartão */}
            <div className="sm:col-span-2">
              <Label htmlFor="card_name" required>Nome no cartão</Label>
              <Input
                id="card_name"
                placeholder="JOÃO DA SILVA"
                className="uppercase"
                {...register('card_name', {
                  onChange: e => {
                    e.target.value = e.target.value.toUpperCase()
                  },
                })}
              />
              <FieldError message={errors.card_name?.message} />
            </div>

            {/* Validade */}
            <div>
              <Label htmlFor="card_expiry" required>Validade</Label>
              <Input
                id="card_expiry"
                placeholder="MM/AA"
                maxLength={5}
                {...register('card_expiry', {
                  onChange: e => {
                    e.target.value = maskExpiry(e.target.value)
                  },
                })}
              />
              <FieldError message={errors.card_expiry?.message} />
            </div>

            {/* CVV */}
            <div>
              <Label htmlFor="card_cvv" required>CVV</Label>
              <Input
                id="card_cvv"
                placeholder="123"
                maxLength={4}
                type="password"
                {...register('card_cvv', {
                  onChange: e => {
                    e.target.value = maskCvv(e.target.value)
                  },
                })}
              />
              <FieldError message={errors.card_cvv?.message} />
            </div>
          </div>
        )}

        {/* Info PIX */}
        {paymentMethod === 'pix' && (
          <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200
                          rounded-xl text-sm text-green-800">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                 viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                 className="text-green-600 shrink-0 mt-0.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <p>
              Ao confirmar, você receberá um <strong>QR code PIX</strong> para pagamento.
              A confirmação é instantânea após o pagamento.
            </p>
          </div>
        )}
      </section>

      {/* ── Erro global ── */}
      {submitError && (
        <div role="alert"
             className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200
                        px-4 py-3 text-sm text-red-700">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="mt-0.5 shrink-0">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          {submitError}
        </div>
      )}

      {/* ── Botão de confirmação ── */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2
                   bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                   text-white font-semibold text-base rounded-xl
                   px-6 py-4 transition-colors
                   disabled:opacity-60 disabled:cursor-not-allowed
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {isSubmitting ? (
          <>
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg"
                 fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10"
                stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Processando…
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18"
                 viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Confirmar pedido
          </>
        )}
      </button>

      <p className="text-center text-xs text-slate-400">
        Ao confirmar, você concorda com os termos de compra.
        Seus dados são protegidos e o pagamento é processado pelo Mercado Pago.
      </p>
    </form>
  )
}
