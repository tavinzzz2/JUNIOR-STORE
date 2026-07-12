// Layout raiz do /admin — NÃO protegido.
// Apenas renderiza children sem verificar sessão,
// para que /admin/login seja acessível sem autenticação.
// A proteção acontece no middleware e no layout de (protected).
export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
