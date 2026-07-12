import type { Metadata } from 'next'
import { LoginForm } from '@/components/admin/LoginForm'

export const metadata: Metadata = { title: 'Login — Admin' }

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12
                            bg-blue-600 rounded-xl mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22" height="22"
                viewBox="0 0 24 24" fill="none"
                stroke="white" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900">Junior Store</h1>
            <p className="text-sm text-slate-500 mt-1">Painel administrativo</p>
          </div>

          {/* Form */}
          <LoginForm />
        </div>

        {/* Rodapé */}
        <p className="text-center text-xs text-slate-400 mt-6">
          Apenas administradores têm acesso a esta área.
        </p>
      </div>
    </div>
  )
}
