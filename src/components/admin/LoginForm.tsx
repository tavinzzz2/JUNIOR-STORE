'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'

interface FormState {
  error: string | null
  isPending: boolean
}

export function LoginForm() {
  const router = useRouter()
  const [state, setState] = useState<FormState>({ error: null, isPending: false })

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const form     = e.currentTarget
    const email    = (form.elements.namedItem('email')    as HTMLInputElement).value.trim()
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    if (!email || !password) {
      setState({ error: 'Preencha e-mail e senha.', isPending: false })
      return
    }

    setState({ error: null, isPending: true })

    try {
      const res  = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setState({ error: data.error ?? 'Erro ao entrar.', isPending: false })
        return
      }

      router.push('/admin')
      router.refresh()
    } catch {
      setState({ error: 'Erro de conexão. Tente novamente.', isPending: false })
    }
  }

  const { error, isPending } = state

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>

      {error && (
        <div role="alert"
             className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200
                        px-4 py-3 text-sm text-red-700">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
               viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
               className="mt-0.5 shrink-0">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12"    y1="8"  y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
          E-mail
        </label>
        <input
          id="email" name="email" type="email"
          autoComplete="email" required disabled={isPending}
          placeholder="admin@juniorstore.com"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5
                     text-sm text-slate-900 placeholder:text-slate-400
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
          Senha
        </label>
        <input
          id="password" name="password" type="password"
          autoComplete="current-password" required disabled={isPending}
          placeholder="••••••••"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5
                     text-sm text-slate-900 placeholder:text-slate-400
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        />
      </div>

      <button
        type="submit" disabled={isPending}
        className="w-full flex items-center justify-center gap-2
                   bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                   text-white font-semibold text-sm rounded-lg
                   px-4 py-2.5 transition-colors
                   disabled:opacity-60 disabled:cursor-not-allowed
                   focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {isPending ? (
          <>
            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg"
                 fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10"
                stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Entrando…
          </>
        ) : 'Entrar'}
      </button>
    </form>
  )
}
