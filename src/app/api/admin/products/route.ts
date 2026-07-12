import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser }    from '@/lib/auth/actions'
import { adminGetProducts, adminCreateProduct } from '@/lib/admin/queries'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  try {
    const products = await adminGetProducts()
    return NextResponse.json({ data: products })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  try {
    const body    = await request.json()
    const product = await adminCreateProduct(body)
    return NextResponse.json({ data: product }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
