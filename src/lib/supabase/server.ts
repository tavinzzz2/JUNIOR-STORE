import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types'

export async function createClient() {
  const cookieStore = await cookies()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Falha explícita ao invés de conectar a undefined
  if (!url || !key) {
    throw new Error(
      `[Supabase] Variáveis de ambiente ausentes.\n` +
      `  NEXT_PUBLIC_SUPABASE_URL=${url ?? 'MISSING'}\n` +
      `  NEXT_PUBLIC_SUPABASE_ANON_KEY=${key ? 'SET' : 'MISSING'}\n` +
      `Verifique seu .env.local e reinicie o servidor.`
    )
  }

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // Erro esperado em Server Components (read-only)
          // Em Route Handlers e Server Actions funciona normalmente
        }
      },
    },
  })
}
