'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { OrderStatus } from '@/types'

interface OrderStatusUpdaterProps {
  orderId:       string
  currentStatus: OrderStatus
}

const allStatuses: { value: OrderStatus; label: string }[] = [
  { value: 'pending',    label: 'Pendente'     },
  { value: 'paid',       label: 'Pago'         },
  { value: 'processing', label: 'Processando'  },
  { value: 'shipped',    label: 'Enviado'      },
  { value: 'delivered',  label: 'Entregue'     },
  { value: 'cancelled',  label: 'Cancelado'    },
]

export function OrderStatusUpdater({ orderId, currentStatus }: OrderStatusUpdaterProps) {
  const router  = useRouter()
  const [status,  setStatus]  = useState<OrderStatus>(currentStatus)
  const [saving,  setSaving]  = useState(false)
  const [success, setSuccess] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  async function handleSave() {
    if (status === currentStatus) return
    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao atualizar.')
      }

      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
      router.refresh()
    } catch (err) {
      setError(String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Atualizar status</h3>

      <select
        value={status}
        onChange={e => setStatus(e.target.value as OrderStatus)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5
                   text-sm text-slate-900 mb-3
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        {allStatuses.map(s => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>

      {error && (
        <p className="text-xs text-red-600 mb-2">{error}</p>
      )}

      <button
        onClick={handleSave}
        disabled={saving || status === currentStatus}
        className="w-full flex items-center justify-center gap-2
                   bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm
                   rounded-lg px-4 py-2.5 transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {saving ? (
          <>
            <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg"
                 fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10"
                stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Salvando…
          </>
        ) : success ? '✓ Salvo!' : 'Salvar status'}
      </button>
    </div>
  )
}
