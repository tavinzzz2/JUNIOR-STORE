import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser }         from '@/lib/auth/actions'
import {
  adminUpdateProduct,
  adminDeleteProduct,
} from '@/lib/admin/queries'

interface Params { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Params) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  const { id } = await params

  try {
    const body    = await req.json()
    const product = await adminUpdateProduct(id, body)
    return NextResponse.json({ data: product })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  const { id } = await params

  try {
    await adminDeleteProduct(id)
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
