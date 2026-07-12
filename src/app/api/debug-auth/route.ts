import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// ROTA DE DIAGNÓSTICO — remover após resolver o bug
// Acesse: GET /api/debug-auth
export async function GET() {
  const report: Record<string, unknown> = {}

  // 1. Variáveis de ambiente
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    console.log("SUPABASE URL:", url)
    console.log("SUPABASE KEY PREFIX:", key?.substring(0, 20))
  report['env'] = {
    NEXT_PUBLIC_SUPABASE_URL: url
      ? `${url.slice(0, 35)}…`
      : '❌ MISSING',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: key
      ? `${key.slice(0, 20)}…`
      : '❌ MISSING',
    NODE_ENV: process.env.NODE_ENV,
  }

  if (!url || !key) {
    return NextResponse.json({
      ok: false,
      step: 'env',
      report,
      fix: 'Crie o arquivo .env.local e reinicie o servidor.',
    })
  }

  try {
    
    const cookieStore = await cookies()
const test = await fetch(`${url}/rest/v1/`, {
  headers: {
    apikey: key!,
    Authorization: `Bearer ${key!}`,
  },
})

console.log("FETCH DIRETO STATUS:", test.status)

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    })

    // Teste do banco
    try {
      const result = await supabase
        .from('categories')
        .select('id')
        .limit(1)

      report['db_ping'] = {
        ok: !result.error,
        error: result.error?.message ?? null,
        code: result.error?.code ?? null,
      }

      console.log('DB RESULT:', result)
    } catch (e: any) {
      console.error('DB PING ERROR:', e)

      report['db_ping'] = {
        ok: false,
        message: e?.message,
        name: e?.name,
        cause: e?.cause,
        stack: e?.stack,
      }
    }

    // Teste da sessão
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession()

    report['auth_session'] = {
      has_session: !!session,
      session_error: sessionError?.message ?? null,
    }

    // Teste do Auth
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: 'probe@diagnostico.local',
      password: 'probe-senha-invalida-123',
    })

    report['auth_probe'] = signInError
      ? {
          ok: false,
          message: signInError.message,
          status: signInError.status,
          name: signInError.name,
          interpretation:
            signInError.message === 'Invalid login credentials'
              ? '✅ Auth funcionando.'
              : `⚠️ ${signInError.message}`,
        }
      : {
          ok: true,
          note: 'Inesperado: probe login funcionou.',
        }
  } catch (err: any) {
    console.error('DEBUG AUTH ERROR:', err)

    report['exception'] = {
      message: err?.message,
      name: err?.name,
      cause: err?.cause,
      stack: err?.stack,
    }
  }

  return NextResponse.json({ ok: true, report })
}