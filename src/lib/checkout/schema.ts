import { z } from 'zod'

// ── Helpers ────────────────────────────────────────────────────────────────────

const requiredString = (label: string) =>
  z.string({ required_error: `${label} é obrigatório.` }).trim().min(1, `${label} é obrigatório.`)

// ── Schema ─────────────────────────────────────────────────────────────────────

export const checkoutSchema = z.object({
  // Cliente
  customer_name: requiredString('Nome completo')
    .min(3, 'Nome deve ter pelo menos 3 caracteres.'),

  customer_email: requiredString('E-mail')
    .email('E-mail inválido.'),

  customer_phone: requiredString('Telefone')
    .min(10, 'Telefone inválido.')
    .max(15, 'Telefone inválido.')
    .regex(/^\d+$/, 'Use apenas números.'),

  // Endereço
  shipping_zip: requiredString('CEP')
    .regex(/^\d{8}$/, 'CEP deve ter 8 dígitos (apenas números).'),

  shipping_street: requiredString('Rua'),

  shipping_number: requiredString('Número'),

  shipping_complement: z.string().trim().optional(),

  shipping_neighborhood: requiredString('Bairro'),

  shipping_city: requiredString('Cidade'),

  shipping_state: requiredString('Estado')
    .length(2, 'Use a sigla do estado (ex: SP).'),

  // Pagamento — validado com superRefine abaixo
  payment_method: z.enum(['pix', 'credit_card', 'debit_card'], {
    required_error: 'Selecione um método de pagamento.',
  }),

  // Cartão (opcional — obrigatório apenas quando payment_method = credit_card / debit_card)
  card_number: z.string().optional(),
  card_name:   z.string().optional(),
  card_expiry: z.string().optional(),
  card_cvv:    z.string().optional(),
})
.superRefine((data, ctx) => {
  if (data.payment_method === 'credit_card' || data.payment_method === 'debit_card') {
    if (!data.card_number || data.card_number.replace(/\s/g, '').length < 16) {
      ctx.addIssue({
        code:    z.ZodIssueCode.custom,
        path:    ['card_number'],
        message: 'Número do cartão inválido.',
      })
    }
    if (!data.card_name || data.card_name.trim().length < 3) {
      ctx.addIssue({
        code:    z.ZodIssueCode.custom,
        path:    ['card_name'],
        message: 'Nome do titular é obrigatório.',
      })
    }
    if (!data.card_expiry || !/^\d{2}\/\d{2}$/.test(data.card_expiry)) {
      ctx.addIssue({
        code:    z.ZodIssueCode.custom,
        path:    ['card_expiry'],
        message: 'Validade inválida (MM/AA).',
      })
    }
    if (!data.card_cvv || !/^\d{3,4}$/.test(data.card_cvv)) {
      ctx.addIssue({
        code:    z.ZodIssueCode.custom,
        path:    ['card_cvv'],
        message: 'CVV inválido.',
      })
    }
  }
})

export type CheckoutSchema = z.infer<typeof checkoutSchema>
