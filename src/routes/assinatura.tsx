import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { useState } from 'react'
import { updateProfile } from '../lib/queries'
import { supabase } from '../lib/supabase'
import { 
  Check, 
  Zap, 
  Sparkles, 
  ChevronLeft, 
  ShieldCheck, 
  FileText, 
  MessageSquare, 
  BarChart3, 
  Loader2,
  Clock
} from 'lucide-react'

export const Route = createFileRoute('/assinatura')({
  component: AssinaturaRoute,
})

function AssinaturaRoute() {
  return (
    <AuthGuard>
      <AssinaturaPage />
    </AuthGuard>
  )
}

function AssinaturaPage() {
  const { profile, user, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<'mensal' | 'anual'>('mensal')

  const plans = {
    mensal: {
      id: 'pro_mensal',
      name: 'Plano Mensal',
      price: 'R$ 19,90',
      period: '/mês',
      savings: null
    },
    anual: {
      id: 'pro_anual',
      name: 'Plano Anual',
      price: 'R$ 14,90',
      period: '/mês',
      savings: 'Economize 25%'
    }
  }

  const features = [
    { title: 'Histórico Ilimitado', desc: 'Acesse todos os seus registros sem limites', icon: <Clock className="w-4 h-4" /> },
    { title: 'Relatórios PDF', desc: 'Gere relatórios profissionais em um clique', icon: <FileText className="w-4 h-4" /> },
    { title: 'Análises Avançadas', desc: 'Gráficos detalhados de lucro e categorias', icon: <BarChart3 className="w-4 h-4" /> },
    { title: 'Suporte Prioritário', desc: 'Atendimento exclusivo via WhatsApp', icon: <MessageSquare className="w-4 h-4" /> },
    { title: 'Segurança PRO', desc: 'Backup automático em tempo real', icon: <ShieldCheck className="w-4 h-4" /> },
  ]

  const handleSubscribe = async () => {
    setLoading(true)
    
    // Simulation of a payment process
    // In a real app, this would redirect to Stripe/Asaas or open a Pix modal
    try {
      // 1. Create a payment record
      const orderId = `order_${Math.random().toString(36).slice(2, 9)}`
      await supabase.from('pagamentos').insert({
        user_id: user!.id,
        order_id: orderId,
        plano: selectedPlan,
        valor: selectedPlan === 'mensal' ? 19.90 : 178.80,
        status: 'pago',
        metodo: 'pix',
        paid_at: new Date().toISOString()
      })

      // 2. Update profile
      const proAte = new Date()
      if (selectedPlan === 'mensal') {
        proAte.setMonth(proAte.getMonth() + 1)
      } else {
        proAte.setFullYear(proAte.getFullYear() + 1)
      }

      await updateProfile(user!.id, {
        plano: 'pro',
        pro_desde: new Date().toISOString(),
        pro_ate: proAte.toISOString()
      })

      await refreshProfile()
      
      // Navigate to a success state or back to profile
      alert('Parabéns! Sua assinatura PRO foi ativada com sucesso. 🎉')
      navigate({ to: '/dashboard' })
    } catch (err) {
      console.error('Erro ao processar assinatura:', err)
      alert('Erro ao processar assinatura. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-10">
      {/* Header */}
      <header className="p-6 flex items-center gap-4">
        <Link to="/perfil" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-gray-50 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-gray-900">Seja PRO</h1>
      </header>

      <div className="px-6 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-2 pt-4">
          <div className="w-20 h-20 bg-brand-green/10 rounded-[32px] flex items-center justify-center text-brand-green mx-auto mb-6 shadow-inner">
            <Zap className="w-10 h-10 fill-current" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-gray-900">Evolua seu MEI</h2>
          <p className="text-gray-500 text-sm leading-relaxed px-4">
            Tenha controle total, relatórios profissionais e suporte exclusivo para crescer seu negócio.
          </p>
        </div>

        {/* Plan Selection */}
        <div className="space-y-4">
          <div className="flex p-1 bg-white rounded-[24px] border border-gray-100 shadow-sm">
            {(['mensal', 'anual'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedPlan(type)}
                className={`flex-1 py-4 rounded-[20px] transition-all relative ${
                  selectedPlan === type ? 'bg-brand-green text-white shadow-lg shadow-green-900/10' : 'text-gray-400 font-bold'
                }`}
              >
                <div className="flex flex-col items-center">
                  <span className="text-sm font-bold uppercase tracking-wider">{type === 'mensal' ? 'Mensal' : 'Anual'}</span>
                  <span className="text-[10px] opacity-80">{type === 'mensal' ? 'R$ 19,90/mês' : 'R$ 14,90/mês'}</span>
                </div>
                {type === 'anual' && (
                  <div className="absolute -top-3 -right-2 bg-brand-amber text-[8px] font-black text-white px-2 py-1 rounded-full uppercase tracking-tighter shadow-sm">
                    -25% OFF
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-brand-green shadow-xl shadow-green-900/5 space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{plans[selectedPlan].name}</p>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-4xl font-serif font-bold text-gray-900">{plans[selectedPlan].price}</span>
                  <span className="text-gray-400 font-bold">{plans[selectedPlan].period}</span>
                </div>
              </div>
              <div className="bg-green-50 text-brand-green text-[10px] font-bold px-3 py-1 rounded-full border border-green-100 uppercase tracking-tight">
                Plano mais popular
              </div>
            </div>

            <div className="space-y-4 pt-2">
              {features.map((f, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-green-50 rounded-full flex items-center justify-center text-brand-green flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{f.title}</p>
                    <p className="text-[10px] text-gray-400">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubscribe}
              disabled={loading}
              className="w-full bg-brand-green text-white py-5 rounded-[20px] font-bold shadow-lg shadow-green-100 flex items-center justify-center gap-2 hover:brightness-105 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Ativar Plano PRO agora
                </>
              )}
            </button>
            
            <p className="text-[10px] text-gray-400 text-center font-medium">
              Pagamento processado de forma segura via PIX ou Cartão. 
              Cancele quando quiser.
            </p>
          </div>
        </div>

        {/* FAQ or Info */}
        <div className="bg-gray-50/50 rounded-[32px] p-6 border border-gray-100/50 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-brand-green shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-gray-700">Satisfação garantida ou seu dinheiro de volta em até 7 dias.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
