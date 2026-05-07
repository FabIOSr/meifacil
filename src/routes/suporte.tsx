import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft, Headset, MessageSquare, Mail, ExternalLink } from 'lucide-react'

export const Route = createFileRoute('/suporte')({
  component: SupportPage,
})

function SupportPage() {
  const whatsappNumber = "551140028922"
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=Olá! Preciso de ajuda com o aplicativo MEI Fácil.`

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-10">
      <header className="p-6 flex items-center gap-4 sticky top-0 bg-[#FDFCF6]/80 backdrop-blur-md z-10">
        <Link to="/perfil" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-gray-50 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-gray-900">Suporte</h1>
      </header>

      <div className="px-6 py-4 space-y-6">
        <div className="text-center space-y-2 py-4">
          <div className="w-20 h-20 bg-green-50 rounded-[32px] flex items-center justify-center text-brand-green mx-auto shadow-sm border border-green-100/50">
            <Headset className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-gray-900 pt-2">Como podemos ajudar?</h2>
          <p className="text-sm text-gray-400 font-medium px-6">Escolha o canal que preferir para falar com nossa equipe.</p>
        </div>

        <div className="space-y-4 pt-4">
          <a 
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#25D366]/10 rounded-2xl flex items-center justify-center text-[#128C7E]">
                <MessageSquare className="w-6 h-6 fill-current" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">WhatsApp</h3>
                <p className="text-[11px] text-gray-400 font-medium">Resposta rápida em horário comercial</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-brand-green transition-colors" />
          </a>

          <a 
            href="mailto:suporte@meifacil.internal"
            className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">E-mail</h3>
                <p className="text-[11px] text-gray-400 font-medium">Dúvidas gerais e solicitações</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
          </a>
        </div>

        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 space-y-4 mt-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Perguntas Frequentes</h3>
          <div className="space-y-4 divide-y divide-gray-50">
            <details className="pt-0 group">
              <summary className="list-none text-sm font-bold text-gray-700 flex justify-between items-center cursor-pointer">
                O app é gratuito?
                <ChevronLeft className="w-4 h-4 text-gray-300 -rotate-90 group-open:rotate-90 transition-transform" />
              </summary>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Sim! Você pode fazer até 30 registros por mês gratuitamente. Para registros ilimitados e relatórios PDF, assine o plano Pro.
              </p>
            </details>

            <details className="pt-4 group">
              <summary className="list-none text-sm font-bold text-gray-700 flex justify-between items-center cursor-pointer">
                Como funciona o WhatsApp?
                <ChevronLeft className="w-4 h-4 text-gray-300 -rotate-90 group-open:rotate-90 transition-transform" />
              </summary>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Basta enviar uma mensagem por voz ou texto para nosso assistente detalhando o valor e o que foi vendido ou gasto. A IA processa e lança no dashboard automaticamente.
              </p>
            </details>
          </div>
        </div>
      </div>
    </div>
  )
}
