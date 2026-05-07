import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'

export const Route = createFileRoute('/cookies')({
  component: CookiesPage,
})

function CookiesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-10">
      <header className="p-6 flex items-center gap-4 sticky top-0 bg-[#FDFCF6]/80 backdrop-blur-md z-10">
        <Link to="/perfil" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-gray-50 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-gray-900">Política de Cookies</h1>
      </header>

      <div className="px-6 py-4 space-y-8 text-gray-600 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">O que são Cookies?</h2>
          <p className="text-sm">
            Cookies são pequenos arquivos de texto armazenados em seu dispositivo para ajudar o site ou aplicativo a funcionar melhor e reconhecer você em visitas futuras.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">Como usamos os Cookies?</h2>
          <p className="text-sm italic font-medium">Usamos cookies para:</p>
          <ul className="list-disc pl-5 text-sm space-y-2">
            <li>Manter sua sessão ativa (Login)</li>
            <li>Lembrar suas preferências de visualização</li>
            <li>Garantir a segurança da sua conta e prevenir fraudes</li>
            <li>Entender como os usuários interagem com as ferramentas para melhorarmos o sistema</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">Cookies de Terceiros</h2>
          <p className="text-sm">
            Podemos utilizar serviços de análise (como o Supabase Auth) que utilizam seus próprios cookies para autenticação e persistência de dados no navegador.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">Como gerenciar Cookies?</h2>
          <p className="text-sm">
            Você pode ajustar as configurações do seu navegador para recusar cookies ou alertar quando eles estiverem sendo enviados. Note que algumas partes do MEI Fácil podem não funcionar corretamente sem cookies.
          </p>
        </section>

        <footer className="pt-10 text-[10px] text-gray-400 uppercase tracking-widest text-center">
          Última atualização: Abril de 2024
        </footer>
      </div>
    </div>
  )
}
