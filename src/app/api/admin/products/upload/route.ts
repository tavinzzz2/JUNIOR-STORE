import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUser }    from '@/lib/auth/actions'
import { createClient }      from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  try {
    const form      = await request.formData()
    const file      = form.get('file')       as File | null
    const productId = form.get('product_id') as string | null

    if (!file || !productId) {
      return NextResponse.json({ error: 'Arquivo e product_id são obrigatórios.' }, { status: 400 })
    }

    const ext      = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const filename = `${productId}/${Date.now()}.${ext}`
    const buffer   = Buffer.from(await file.arrayBuffer())

    const supabase = await createClient()

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(filename, buffer, {
        contentType: file.type,
        upsert:      true,
      })

    if (uploadError) throw new Error(uploadError.message)

    const { data } = supabase.storage.from('products').getPublicUrl(filename)

    return NextResponse.json({ url: data.publicUrl })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
