import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser }           from '@/lib/auth/actions'
import { adminUpdateOrderStatus }   from '@/lib/admin/queries'
import type { OrderStatus }         from '@/types'

interface Params { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  const { id }   = await params
  const { status } = await req.json() as { status: OrderStatus }

  if (!status) return NextResponse.json({ error: 'Status obrigatório.' }, { status: 400 })

  try {
    await adminUpdateOrderStatus(id, status)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
