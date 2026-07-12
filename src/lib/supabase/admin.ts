import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types'

/**
 * Cliente com service_role_key.
 * Bypassa RLS — usar APENAS em rotas de servidor confiáveis (webhooks, jobs).
 * NUNCA expor no cliente.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      '[Supabase Admin] Variáveis ausentes.\n' +
      `  NEXT_PUBLIC_SUPABASE_URL=${url ?? 'MISSING'}\n` +
      `  SUPABASE_SERVICE_ROLE_KEY=${key ? 'SET' : 'MISSING'}`
    )
  }

  return createSupabaseClient<Database>(url, key, {
    auth: {
      autoRefreshToken:  false,
      persistSession:    false,
    },
  })
}
