import Link from 'next/link'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">

          {/* Marca */}
          <div>
            <span className="text-white font-bold text-lg block mb-3">
              Junior Store
            </span>
            <p className="text-sm leading-relaxed">
              As melhores peças com o melhor preço. Compra segura e entrega rápida.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white text-sm font-semibold mb-3 uppercase tracking-wider">
              Loja
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/catalog" className="hover:text-white transition-colors">
                  Catálogo
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Carrinho
                </Link>
              </li>
            </ul>
          </div>

          {/* Pagamento */}
          <div>
            <h3 className="text-white text-sm font-semibold mb-3 uppercase tracking-wider">
              Pagamento
            </h3>
            <div className="flex items-center gap-3 flex-wrap">
              {/* PIX */}
              <div className="bg-slate-800 rounded px-2.5 py-1.5 text-xs font-semibold text-white">
                PIX
              </div>
              {/* Cartão */}
              <div className="bg-slate-800 rounded px-2.5 py-1.5 text-xs font-semibold text-white">
                Cartão
              </div>
            </div>
            <p className="text-xs mt-3 leading-relaxed">
              Pagamentos processados com segurança via Mercado Pago.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row
                        items-center justify-between gap-3 text-xs">
          <p>© {year} Junior Store. Todos os direitos reservados.</p>
          <Link href="/admin" className="hover:text-white transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  )
}
