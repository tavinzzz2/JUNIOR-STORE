import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/actions'
import { LogoutButton } from '@/components/admin/LogoutButton'

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  // Proteção no Server Component — middleware já redirecionou,
  // mas esta é a segunda linha de defesa.
  if (!user) redirect('/admin/login')

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col shrink-0">

        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-slate-200">
          <span className="font-bold text-slate-900 text-base tracking-tight">
            Junior Store
          </span>
          <span className="ml-2 text-[10px] font-semibold uppercase tracking-widest
                           bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
            Admin
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <NavItem href="/admin"          icon="dashboard" label="Dashboard" />
          <NavItem href="/admin/products" icon="products"  label="Produtos"  />
          <NavItem href="/admin/orders"   icon="orders"    label="Pedidos"   />
        </nav>

        {/* Usuário + Logout */}
        <div className="px-3 py-4 border-t border-slate-200">
          <div className="flex items-center gap-2 px-3 py-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center
                            text-white text-xs font-bold shrink-0">
              {user.email?.[0].toUpperCase() ?? 'A'}
            </div>
            <span className="text-xs text-slate-600 truncate">{user.email}</span>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

// ── Nav item ──────────────────────────────────────────────────────────────────

function NavItem({
  href,
  icon,
  label,
}: {
  href:  string
  icon:  'dashboard' | 'products' | 'orders'
  label: string
}) {
  const icons = {
    dashboard: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" strokeWidth="2"
           strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="9" x="3"  y="3"  rx="1" />
        <rect width="7" height="5" x="14" y="3"  rx="1" />
        <rect width="7" height="9" x="14" y="12" rx="1" />
        <rect width="7" height="5" x="3"  y="16" rx="1" />
      </svg>
    ),
    products: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" strokeWidth="2"
           strokeLinecap="round" strokeLinejoin="round">
        <path d="m7.5 4.27 9 5.15" />
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
    orders: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" strokeWidth="2"
           strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
  }

  return (
    <a
      href={href}
      className="flex items-center gap-2.5 rounded-lg px-3 py-2
                 text-sm font-medium text-slate-600
                 hover:bg-slate-100 hover:text-slate-900
                 transition-colors group"
    >
      <span className="text-slate-400 group-hover:text-slate-600 transition-colors">
        {icons[icon]}
      </span>
      {label}
    </a>
  )
}
