'use client'

import { useEffect, useRef } from 'react'
import { useRouter }         from 'next/navigation'

interface OrderStatusPollerProps {
  orderId:       string
  currentStatus: string
}

export function OrderStatusPoller({ orderId, currentStatus }: OrderStatusPollerProps) {
  const router    = useRouter()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    // Só faz polling se estiver pendente
    if (currentStatus !== 'pending') return

    let attempts = 0
    const MAX_ATTEMPTS = 72 // ~6 minutos (a cada 5s)

    intervalRef.current = setInterval(async () => {
      attempts++

      if (attempts > MAX_ATTEMPTS) {
        if (intervalRef.current) clearInterval(intervalRef.current)
        return
      }

      try {
        const res  = await fetch(`/api/orders/${orderId}/status`)
        const data = await res.json()

        if (data.payment_status === 'approved') {
          if (intervalRef.current) clearInterval(intervalRef.current)
          router.refresh() // recarrega o Server Component com o novo status
        }

        if (data.payment_status === 'rejected') {
          if (intervalRef.current) clearInterval(intervalRef.current)
          router.refresh()
        }
      } catch {
        // Falha silenciosa — tenta na próxima iteração
      }
    }, 5000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [orderId, currentStatus, router])

  return null // componente invisível — só faz polling
}
