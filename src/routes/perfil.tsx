import { createFileRoute, Link } from '@tanstack/react-router'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { useState, useEffect } from 'react'
import { updateProfile } from '../lib/queries'
import { 
  Check, 
  ShieldCheck, 
  Zap, 
  Sparkles, 
  ArrowRight, 
  Pencil,
  X, 
  LogOut, 
  ChevronRight, 
  MessageSquare,
  ChevronLeft,
  Headset,
  FileText,
  Lock as LucideLock
} from 'lucide-react'

export const Route = createFileRoute('/perfil')({
  component: PerfilRoute,
})

function PerfilRoute() {
  return (
    <AuthGuard>
      <PerfilPage />
    </AuthGuard>
  )
}

function Modal({ isOpen, onClose, title, subtitle, children }: { isOpen: boolean, onClose: () => void, title: string, subtitle?: string, children: React.ReactNode }) {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex flex-col items-center justify-end animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-[420px] bg-[#FDFCF6] rounded-t-[32px] p-8 space-y-6 animate-in slide-in-from-bottom duration-300 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-2" />
        <button onClick={onClose} className="absolute right-6 top-6 w-8 h-8 flex items-center justify-center bg-white border border-gray-100 rounded-full text-gray-400">
          <X className="w-5 h-5" />
        </button>
        <div className="space-y-1">
          <h3 className="text-2xl font-serif font-bold text-[#1A1A1A]">{title}</h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}

function PerfilPage() {
  const { profile, user, logout, refreshProfile } = useAuth()
  
  // Modals state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isMeiModalOpen, setIsMeiModalOpen] = useState(false)
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false)

  // Form states
  const [nome, setNome] = useState('')
  const [atividade, setAtividade] = useState('')
  const [meiDesde, setMeiDesde] = useState('')
  const [cnpj, setCnpj] = useState('')
  const [tipoAtividade, setTipoAtividade] = useState('')
  const [dasVencimento, setDasVencimento] = useState(20)
  const [whatsapp, setWhatsapp] = useState('')

  useEffect(() => {
    if (profile) {
      setNome(profile.nome || '')
      setAtividade(profile.atividade || '')
      setMeiDesde(profile.mei_desde || '')
      setCnpj(profile.cnpj || '')
      setTipoAtividade(profile.tipo_atividade || '')
      setDasVencimento(profile.dia_vencimento_das || 20)
      setWhatsapp(profile.whatsapp || '')
    }
  }, [profile])

  const handleSaveProfile = async () => {
    try {
      await updateProfile(user!.id, { nome, atividade })
      await refreshProfile()
      setIsProfileModalOpen(false)
    } catch (e) {
      alert('Erro ao salvar')
    }
  }

  const handleSaveMeiData = async () => {
    try {
      await updateProfile(user!.id, { 
        cnpj, 
        tipo_atividade: tipoAtividade, 
        dia_vencimento_das: dasVencimento,
        mei_desde: meiDesde 
      })
      await refreshProfile()
      setIsMeiModalOpen(false)
    } catch (e) {
      alert('Erro ao salvar')
    }
  }

  const handleSaveWhatsApp = async () => {
    try {
      await updateProfile(user!.id, { whatsapp })
      await refreshProfile()
      setIsWhatsAppModalOpen(false)
    } catch (e) {
      alert('Erro ao salvar')
    }
  }

  const handleToggleNotification = async (field: 'lembrete_das' | 'resumo_semanal' | 'lembrete_limite') => {
    // Current value, default to true if undefined
    const currentValue = profile?.[field] !== false
    try {
      await updateProfile(user!.id, { [field]: !currentValue })
      await refreshProfile()
    } catch (e) {
      console.error('Error toggling notification:', e)
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-24">
      {/* Header Bar */}
      <header className="p-6 flex items-center justify-between">
        <Link to="/dashboard" className="text-gray-400">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="font-serif font-bold text-xl text-[#1A1A1A]">Meu perfil</h1>
        <div className="w-6 h-6" /> {/* Spacer */}
      </header>

      <div className="px-5 space-y-4">
        {/* 1. Profile Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm flex items-center justify-between border border-gray-100/50">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-brand-green rounded-full flex-shrink-0 flex items-center justify-center text-white text-3xl font-serif font-bold border-2 border-white shadow-md overflow-hidden aspect-square">
              {profile?.image ? <img src={profile.image} alt="Avatar" className="w-full h-full object-cover" /> : (profile?.nome?.[0] || 'S')}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-[#1A1A1A] truncate">{profile?.nome || 'Empreendedor'}</h2>
              <p className="text-sm text-gray-500 font-medium">
                {profile?.atividade || 'Configure seu perfil'}
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsProfileModalOpen(true)}
            className="w-10 h-10 flex-shrink-0 flex items-center justify-center text-gray-300 hover:text-gray-500 transition-colors"
          >
            <Pencil className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Plan Card */}
        {profile?.plano === 'pro' ? (
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-amber-100 flex items-center gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2">
              <Sparkles className="w-12 h-12 text-brand-amber/10 -rotate-12" />
            </div>
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex-shrink-0 flex items-center justify-center text-brand-amber shadow-sm">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#1A1A1A]">Você é Assinante Pro</h3>
                <span className="px-2 py-0.5 bg-brand-amber/10 text-[8px] font-bold text-brand-amber rounded-full uppercase tracking-wider border border-brand-amber/20">Ativo</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">Acesso ilimitado a relatórios e suporte IA</p>
              {profile?.pro_ate && (
                <p className="text-[10px] text-brand-green font-bold mt-1 uppercase tracking-tight">
                  Próxima renovação: {new Date(profile.pro_ate).toLocaleDateString('pt-BR')}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#E8F5EE] rounded-[24px] p-6 flex items-center justify-between border border-brand-green/5">
            <div className="space-y-1">
              <h3 className="font-bold text-[#1A1A1A]">Plano Gratuito</h3>
              <p className="text-xs text-gray-500">30 registros/mês</p>
              <p className="text-[11px] text-gray-400 mt-2">Pro por R$ 19/mês — relatório PDF, histórico ilimitado e mais</p>
            </div>
            <Link 
              to="/assinatura"
              className="px-5 py-2.5 bg-brand-green text-white rounded-full text-sm font-bold shadow-md active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              Assinar Pro <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        )}

        {/* 3. DADOS DO MEI Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100/50 space-y-5">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dados do MEI</p>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">CNPJ</span>
              <span className="text-gray-400 italic">{profile?.cnpj || 'Não informado'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">MEI desde</span>
              <span className="text-gray-900 font-bold">{profile?.mei_desde || 'Não informado'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Atividade</span>
              <span className="text-gray-900 font-bold">{profile?.tipo_atividade || 'Prestador de serviços'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Limite anual</span>
              <span className="text-gray-900 font-bold">R$ {Number(profile?.faturamento_limite || 81000).toLocaleString('pt-BR')}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Vencimento DAS</span>
              <span className="text-gray-900 font-bold">Todo dia {profile?.dia_vencimento_das || 20}</span>
            </div>
          </div>

          <button 
            onClick={() => setIsMeiModalOpen(true)}
            className="w-full pt-4 border-t border-gray-50 flex items-center justify-center gap-2 text-brand-green text-sm font-bold active:opacity-60 transition-opacity"
          >
            <Pencil className="w-4 h-4" /> Editar dados
          </button>
        </div>

        {/* 4. WhatsApp Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100/50 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-brand-green">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{profile?.whatsapp || 'Não conectado'}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {profile?.whatsapp ? (
                      <>
                        <Check className="w-3 h-3 text-brand-green" />
                        <span className="text-[10px] text-brand-green font-bold uppercase tracking-widest">Conectado</span>
                      </>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Aguardando</span>
                    )}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsWhatsAppModalOpen(true)}
                className="text-xs font-bold text-brand-green"
              >
                Trocar número
              </button>
            </div>
          
          <Link to="/whatsapp" className="block text-center text-xs font-bold text-gray-500 hover:text-brand-green transition-colors">
            Abrir página do WhatsApp →
          </Link>
        </div>

        {/* 5. NOTIFICAÇÕES Card */}
        <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100/50 space-y-6">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Notificações</p>
          
          <div className="space-y-6 divide-y divide-gray-50">
            <div className="flex items-center justify-between pt-0">
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-gray-900">Lembrete do DAS</p>
                <p className="text-[11px] text-gray-400">Avisamos 5 dias antes do vencimento</p>
              </div>
              <button 
                onClick={() => handleToggleNotification('lembrete_das')}
                className={`w-12 h-6 rounded-full relative transition-colors ${profile?.lembrete_das !== false ? 'bg-brand-green' : 'bg-gray-100'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${profile?.lembrete_das !== false ? 'right-1' : 'left-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-bold ${profile?.plano === 'pro' ? 'text-gray-900' : 'text-gray-400'}`}>Resumo semanal</p>
                  {profile?.plano !== 'pro' && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-green-50 text-[8px] font-bold text-brand-green rounded-md uppercase tracking-tight border border-brand-green/10">
                      <LucideLock className="w-2 h-2" /> Pro
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400">Receba um resumo das suas finanças toda segunda</p>
              </div>
              <button 
                disabled={profile?.plano !== 'pro'}
                onClick={() => handleToggleNotification('resumo_semanal')}
                className={`w-12 h-6 rounded-full relative transition-colors ${profile?.plano === 'pro' ? (profile?.resumo_semanal !== false ? 'bg-brand-green' : 'bg-gray-100') : 'bg-gray-100 cursor-not-allowed'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${profile?.plano === 'pro' && profile?.resumo_semanal !== false ? 'right-1' : 'left-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-bold ${profile?.plano === 'pro' ? 'text-gray-900' : 'text-gray-400'}`}>Alerta de limite MEI</p>
                  {profile?.plano !== 'pro' && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-green-50 text-[8px] font-bold text-brand-green rounded-md uppercase tracking-tight border border-brand-green/10">
                      <LucideLock className="w-2 h-2" /> Pro
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400">Avisamos quando passar de 80% do limite anual</p>
              </div>
              <button 
                disabled={profile?.plano !== 'pro'}
                onClick={() => handleToggleNotification('lembrete_limite')}
                className={`w-12 h-6 rounded-full relative transition-colors ${profile?.plano === 'pro' ? (profile?.lembrete_limite !== false ? 'bg-brand-green' : 'bg-gray-100') : 'bg-gray-100 cursor-not-allowed'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${profile?.plano === 'pro' && profile?.lembrete_limite !== false ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* 6. Legal / Support Card */}
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100/50 overflow-hidden divide-y divide-gray-50">
          <Link to="/suporte" className="w-full p-6 flex items-center justify-between active:bg-gray-50 transition-colors text-left">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-green-50 rounded-2xl flex items-center justify-center text-brand-green">
                <Headset className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-gray-700">Falar com suporte</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </Link>
          
          <Link to="/termos" className="w-full p-6 flex items-center justify-between active:bg-gray-50 transition-colors text-left">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-gray-700">Termos de uso</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </Link>

          <Link to="/privacidade" className="w-full p-6 flex items-center justify-between active:bg-gray-50 transition-colors text-left">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-gray-700">Política de privacidade</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </Link>

          <Link to="/cookies" className="w-full p-6 flex items-center justify-between active:bg-gray-50 transition-colors text-left">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-gray-700">Política de Cookies</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </Link>
        </div>

        {/* 7. Logout Link */}
        <div className="pt-6 pb-12">
          <button 
            onClick={logout}
            className="w-full flex items-center justify-between px-4 text-brand-coral font-bold active:opacity-60 transition-opacity"
          >
            <div className="flex items-center gap-3">
              <LogOut className="w-5 h-5" />
              <span className="text-sm">Sair da conta</span>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Modals remain the same but use the updated styling */}
      <Modal 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
        title="Editar perfil"
        subtitle="Atualize seu nome e atividade"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Nome Completo</label>
            <input 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium outline-none focus:bg-white focus:border-brand-green/30"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Profissão</label>
            <input 
              value={atividade}
              onChange={(e) => setAtividade(e.target.value)}
              placeholder="Ex: Cabeleireira"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium outline-none focus:bg-white focus:border-brand-green/30"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button onClick={() => setIsProfileModalOpen(false)} className="flex-1 py-4 rounded-2xl font-bold text-gray-500 bg-gray-50">Cancelar</button>
            <button onClick={handleSaveProfile} className="flex-1 py-4 bg-brand-green text-white rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all">Salvar</button>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isMeiModalOpen} 
        onClose={() => setIsMeiModalOpen(false)} 
        title="Dados do MEI"
        subtitle="Mantemos esses dados privados"
      >
        <div className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">CNPJ</label>
            <input 
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
              placeholder="00.000.000/0000-00"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium outline-none focus:bg-white focus:border-brand-green/30"
            />
            <p className="text-[10px] text-gray-400 ml-1">Deixe em branco se ainda não tem CNPJ.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">MEI desde (Ano)</label>
            <input 
              value={meiDesde}
              onChange={(e) => setMeiDesde(e.target.value)}
              placeholder="2021"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium outline-none focus:bg-white focus:border-brand-green/30"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Atividade</label>
            <div className="flex flex-wrap gap-2">
              {['Prestador de serviços', 'Comércio', 'Indústria', 'Comércio + Serviços'].map(type => (
                <button 
                  key={type}
                  onClick={() => setTipoAtividade(type)}
                  className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all border ${tipoAtividade === type ? 'bg-brand-green border-brand-green text-white shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Vencimento do DAS</label>
            <div className="flex gap-2">
              {[20, 10, 25].map(day => (
                <button 
                  key={day}
                  onClick={() => setDasVencimento(day)}
                  className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all border ${dasVencimento === day ? 'bg-brand-green border-brand-green text-white shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'}`}
                >
                  Todo dia {day}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-[10px] font-bold text-gray-400 leading-none">Limite anual: <span className="text-gray-900">R$ 81.000 (definido pela Receita)</span></p>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setIsMeiModalOpen(false)} className="flex-1 py-4 rounded-2xl font-bold text-gray-500 bg-gray-50">Cancelar</button>
            <button onClick={handleSaveMeiData} className="flex-1 py-4 bg-brand-green text-white rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all">Salvar</button>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isWhatsAppModalOpen} 
        onClose={() => setIsWhatsAppModalOpen(false)} 
        title="Trocar número do WhatsApp"
        subtitle="Você precisará confirmar o novo número enviando 'oi' para o assistente"
      >
        <div className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Novo número</label>
            <div className="flex gap-2">
              <div className="bg-gray-100 rounded-2xl p-4 text-sm font-bold text-gray-400 flex items-center justify-center">+55</div>
              <input 
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="(11) 98765-4321"
                className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-medium outline-none focus:bg-white focus:border-brand-green/30"
              />
            </div>
          </div>

          <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
            <p className="text-xs text-green-800 font-medium leading-relaxed">
              Após salvar, abra a página do WhatsApp e envie "oi" do novo número para reativar o assistente.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setIsWhatsAppModalOpen(false)} className="flex-1 py-4 rounded-2xl font-bold text-gray-500 bg-gray-50">Cancelar</button>
            <button onClick={handleSaveWhatsApp} className="flex-1 py-4 bg-brand-green text-white rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all">Salvar número</button>
          </div>
        </div>
      </Modal>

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
        <Link to="/whatsapp" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">💬</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">WhatsApp</span>
        </Link>
        <Link to="/perfil" className="flex flex-col items-center gap-1 text-brand-green">
          <span className="text-xl">👤</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
        </Link>
      </nav>
    </div>
  )
}
