'use server'

import { createClient } from '@/lib/supabase/server'

// Helper para Server Components lerem o usuário atual
export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}
