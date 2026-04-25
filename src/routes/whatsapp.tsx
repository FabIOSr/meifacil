import { createFileRoute, Link } from '@tanstack/react-router'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { 
  MessageSquare, 
  ArrowRight, 
  ShieldCheck, 
  ChevronLeft, 
  Check, 
  Copy, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Sparkles, 
  Calendar,
  RefreshCw,
  HelpCircle,
  Power
} from 'lucide-react'

export const Route = createFileRoute('/whatsapp')({
  component: WhatsAppRoute,
})

function WhatsAppRoute() {
  return (
    <AuthGuard>
      <WhatsAppPage />
    </AuthGuard>
  )
}

function WhatsAppPage() {
  const { profile } = useAuth()
  
  const botNumber = "+55 11 4002-8922" // Number from screenshot
  const whatsappUrl = `https://wa.me/${botNumber.replace(/\D/g, '')}?text=Oi! Vim do app e quero registrar um lançamento.`

  const handleCopy = () => {
    navigator.clipboard.writeText(botNumber)
    alert('Número copiado!')
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-24">
      {/* Header */}
      <header className="p-6 flex items-center justify-between">
        <Link to="/dashboard" className="text-gray-400">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="font-serif font-bold text-xl text-[#1A1A1A]">WhatsApp</h1>
        <div className="w-6 h-6" />
      </header>

      <div className="px-5 space-y-4">
        {/* 1. Status Card */}
        <div className="bg-[#E8F5EE] rounded-[24px] p-6 flex items-center justify-between border border-brand-green/5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-brand-green shadow-sm">
              <MessageSquare className="w-7 h-7 fill-brand-green/10" />
            </div>
            <div>
              <h3 className="font-bold text-[#1A1A1A] text-sm">Assistente conectado</h3>
              <p className="text-xs text-gray-500 font-medium">{profile?.whatsapp || 'Número não configurado'}</p>
            </div>
          </div>
          <div className="px-3 py-1 bg-brand-green/10 text-brand-green rounded-full flex items-center gap-1.5 border border-brand-green/20">
            <Check className="w-3 h-3" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Ativo</span>
          </div>
        </div>

        {/* 2. Number Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100/50 space-y-5">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Número do assistente</p>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-serif font-bold text-[#1A1A1A] tracking-tight">{botNumber}</span>
              <button 
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-brand-green rounded-lg text-[11px] font-bold border border-gray-100 active:scale-95 transition-all"
              >
                <Copy className="w-3.5 h-3.5" /> Copiar
              </button>
            </div>
          </div>
          
          <a 
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 bg-brand-green text-white rounded-[20px] font-bold shadow-lg shadow-green-100 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <MessageSquare className="w-5 h-5 fill-white" />
            Abrir conversa no WhatsApp
          </a>
        </div>

        {/* 3. Instructions Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100/50 space-y-6">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">O que você pode mandar</p>
          
          <div className="space-y-5">
            {[
              { icon: <ArrowUpCircle className="w-5 h-5" />, color: 'bg-green-50 text-brand-green', title: 'Registrar entrada', desc: '"Recebi 200 do João, corte"' },
              { icon: <ArrowDownCircle className="w-5 h-5" />, color: 'bg-red-50 text-brand-coral', title: 'Registrar saída', desc: '"Gastei 35 com almoço"' },
              { icon: <Sparkles className="w-5 h-5" />, color: 'bg-gray-50 text-gray-400', title: 'Ver resumo do mês', desc: '"Resumo" ou "Como estou esse mês?"' },
              { icon: <Calendar className="w-5 h-5" />, color: 'bg-gray-50 text-gray-400', title: 'Consultar DAS', desc: '"Quando vence o DAS?"' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${item.color}`}>
                  {item.icon}
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#1A1A1A]">{item.title}</p>
                  <p className="text-xs text-gray-400 italic font-medium">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Last Messages Card (Chat Preview) */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100/50 space-y-5">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Últimas mensagens</p>
            <button className="text-[10px] font-bold text-brand-green uppercase tracking-widest flex items-center gap-1">
              Ver histórico <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-4">
            {/* User message */}
            <div className="flex flex-col items-end space-y-1">
              <div className="bg-brand-green text-white p-3 px-4 rounded-[20px] rounded-tr-none text-xs font-medium max-w-[85%] shadow-sm">
                Recebi 120 da Maria, corte e escova
              </div>
              <span className="text-[9px] text-gray-300 font-bold mr-1">14:32</span>
            </div>

            {/* Bot message */}
            <div className="flex flex-col items-start space-y-1">
              <div className="bg-[#EFEBE2] text-[#4A4A4A] p-3 px-4 rounded-[20px] rounded-tl-none text-xs font-medium max-w-[85%] leading-relaxed shadow-sm">
                Anotado! ✅ Entrada de R$ 120,00 — Corte e escova (Maria). Seu saldo do mês está em R$ 2.880.
              </div>
              <span className="text-[9px] text-gray-300 font-bold ml-1">14:32</span>
            </div>

            {/* User message 2 */}
            <div className="flex flex-col items-end space-y-1">
              <div className="bg-brand-green text-white p-3 px-4 rounded-[20px] rounded-tr-none text-xs font-medium max-w-[85%] shadow-sm">
                Gastei 48 com produto de limpeza
              </div>
              <span className="text-[9px] text-gray-300 font-bold mr-1">09:15</span>
            </div>
            
            {/* Bot message 2 */}
            <div className="flex flex-col items-start space-y-1">
              <div className="bg-[#EFEBE2] text-[#4A4A4A] p-3 px-4 rounded-[20px] rounded-tl-none text-xs font-medium max-w-[85%] leading-relaxed shadow-sm">
                Registrei a saída de R$ 48,00 em 'produtos'. Quer ver seu resumo?
              </div>
              <span className="text-[9px] text-gray-300 font-bold ml-1">09:15</span>
            </div>
          </div>
        </div>

        {/* 5. Bottom Actions Card */}
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100/50 overflow-hidden divide-y divide-gray-50">
          <button className="w-full p-6 flex items-center gap-4 active:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-gray-700">Reconectar assistente</span>
          </button>
          
          <Link to="/perfil" className="w-full p-6 flex items-center gap-4 active:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-gray-700">Trocar número no perfil</span>
          </Link>

          <button className="w-full p-6 flex items-center gap-4 active:bg-gray-50 transition-colors">
            <div className="w-10 h-10 bg-red-50 rounded-2xl flex items-center justify-center text-brand-coral">
              <Power className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-brand-coral">Desconectar</span>
          </button>
        </div>

        {/* User requested footer elements */}
        <div className="pt-2 space-y-4">
          <div className="bg-white rounded-3xl p-4 flex items-center justify-center gap-3 opacity-60 border border-gray-100">
            <ShieldCheck className="w-4 h-4 text-brand-green" />
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tight">Criptografia de ponta a ponta</p>
          </div>
          
          <div className="text-center space-y-1 px-4">
            <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
              Suas mensagens são privadas e usadas só para registrar seus lançamentos.
            </p>
            <p className="text-[10px] text-brand-green font-bold uppercase tracking-widest pt-1">
              Número oficial: {botNumber}
            </p>
          </div>
        </div>

        <p className="text-center text-[10px] text-gray-300 font-bold uppercase tracking-widest pb-12">
          MEI Fácil • Versão 1.0.4 (Beta)
        </p>
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-gray-100 flex items-center justify-around px-4 z-40 max-w-[420px] mx-auto">
        <Link to="/dashboard" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">🏠</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Início</span>
        </Link>
        <Link to="/historico" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">📋</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Histórico</span>
        </Link>
        <Link to="/whatsapp" className="flex flex-col items-center gap-1 text-brand-green">
          <span className="text-xl">💬</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">WhatsApp</span>
        </Link>
        <Link to="/perfil" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">👤</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
        </Link>
      </nav>
    </div>
  )
}
