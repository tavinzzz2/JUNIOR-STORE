import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Atualiza o token de sessão — nunca remover este await
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Rotas que NÃO exigem autenticação dentro de /admin
  const publicAdminRoutes = ['/admin/login']
  const isPublicAdminRoute = publicAdminRoutes.some(
    route => pathname === route || pathname === route + '/'
  )

  // Rota dentro do /admin que precisa de proteção
  const isProtectedAdminRoute =
    pathname.startsWith('/admin') && !isPublicAdminRoute

  // 1. Não autenticado tentando acessar rota protegida → login
  if (isProtectedAdminRoute && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/admin/login'
    // Preserva destino para redirecionar após login
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 2. Já autenticado tentando acessar /admin/login → dashboard
  if (isPublicAdminRoute && user) {
    const redirect = request.nextUrl.searchParams.get('redirect')
    const destUrl  = request.nextUrl.clone()
    destUrl.pathname = redirect && redirect.startsWith('/admin') ? redirect : '/admin'
    destUrl.search   = ''
    return NextResponse.redirect(destUrl)
  }

  // Todos os outros casos: deixa passar, propagando cookies de sessão
  return supabaseResponse
}
