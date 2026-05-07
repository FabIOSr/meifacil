import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft, ShieldCheck } from 'lucide-react'

export const Route = createFileRoute('/privacidade')({
  component: PrivacidadePage,
})

function PrivacidadePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-10">
      <header className="p-6 flex items-center gap-4 sticky top-0 bg-[#FDFCF6]/80 backdrop-blur-md z-10">
        <Link to="/perfil" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-gray-50 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-gray-900">Privacidade</h1>
      </header>

      <div className="px-6 py-4 space-y-8 text-gray-600 leading-relaxed">
        <div className="bg-green-50 rounded-[32px] p-6 flex items-start gap-4 border border-green-100/50">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-brand-green shadow-sm shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">Dados Protegidos</h3>
            <p className="text-[11px] text-gray-500 mt-1">Sua segurança é nossa prioridade. Seus dados financeiros são privados e criptografados.</p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">1. Coleta de Dados</h2>
          <p className="text-sm">
            Coletamos informações básicas de perfil (nome, atividade) e dados de transações que você registra voluntariamente através do dashboard ou via mensagens do WhatsApp.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">2. Uso das Informações</h2>
          <p className="text-sm">
            Seus dados são utilizados exclusivamente para gerar os relatórios e análises de desempenho do seu negócio MEI. Não vendemos seus dados para terceiros em nenhuma hipótese.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">3. Inteligência Artificial</h2>
          <p className="text-sm">
            As mensagens enviadas pelo WhatsApp são processadas por modelos de linguagem (IA) para extrair os valores e descrições dos lançamentos. Esse processamento é automatizado e os dados não são armazenados de forma persistente pelos provedores de IA.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">4. Seus Direitos</h2>
          <p className="text-sm">
            Em conformidade com a LGPD, você pode solicitar a exclusão total da sua conta e de todos os seus dados a qualquer momento através das configurações ou do suporte.
          </p>
        </section>

        <footer className="pt-10 text-[10px] text-gray-400 uppercase tracking-widest text-center">
          Última atualização: Abril de 2024
        </footer>
      </div>
    </div>
  )
}
