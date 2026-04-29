import { createFileRoute, useNavigate, useLocation } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthGuard'
import { CheckCircle2, MessageSquare } from 'lucide-react'
import { updateProfile } from '../lib/queries'
import { AuthGuard } from '../components/AuthGuard'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingRoute,
})

function OnboardingRoute() {
  return (
    <AuthGuard>
      <OnboardingPage />
    </AuthGuard>
  )
}

function OnboardingPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, user, refreshProfile, loading } = useAuth()
  
  // Prevent re-entering onboarding if already complete
  useEffect(() => {
    if (!loading && profile?.onboarding_completo) {
      navigate({ to: '/dashboard', replace: true })
    }
  }, [profile, loading, navigate])

  // Read state from AuthGuard or profile
  const { 
    step: stateStep = 0, 
    nome: stateNome = null, 
    atividade: stateAtividade = null 
  } = (location.state as any) || {}

  const initialStep = profile?.onboarding_step ?? stateStep
  const initialNome = profile?.nome ?? stateNome
  const initialAtividade = profile?.atividade ?? stateAtividade

  const [currentStep, setCurrentStep] = useState(initialStep)
  const [isFinishing, setIsFinishing] = useState(false)
  const [formData, setFormData] = useState({
    name: initialNome || '',
    whatsapp: profile?.whatsapp || '',
    activity: initialAtividade || '',
    cnpj: profile?.cnpj || '',
    activityType: profile?.tipo_atividade || 'servico',
    dasDueDay: profile?.dia_vencimento_das || 20,
  })

  // Animation state
  const [showSuccess, setShowSuccess] = useState(false)

  const handleNext = async () => {
    try {
      if (currentStep === 0) {
        // Save Name and WhatsApp
        if (!formData.name.trim() || !formData.whatsapp.trim()) {
          alert("Por favor, preencha seu nome e WhatsApp.")
          return
        }
        await updateProfile(user!.id, { 
          nome: formData.name, 
          whatsapp: formData.whatsapp,
          onboarding_step: 1 
        })
        await refreshProfile()
        setCurrentStep(1)
      } else if (currentStep === 1) {
        // Save Activity
        await updateProfile(user!.id, { atividade: formData.activity, onboarding_step: 2 })
        await refreshProfile()
        setCurrentStep(2)
      } else if (currentStep === 2) {
        // Save MEI Type and Finish
        setIsFinishing(true)
        await updateProfile(user!.id, { 
          atividade: formData.activity,
          cnpj: formData.cnpj,
          dia_vencimento_das: formData.dasDueDay,
          tipo_atividade: formData.activityType,
          onboarding_step: 3,
          onboarding_completo: true 
        })
        await refreshProfile()
        
        setShowSuccess(true)
        
        setTimeout(() => {
          navigate({ to: '/dashboard', replace: true })
        }, 2000)
      }
    } catch (err: any) {
      alert("Erro ao salvar: " + err.message)
      setIsFinishing(false)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  if (showSuccess) {
    const isFromWhatsApp = user?.email?.endsWith('@whatsapp.meifacil.internal')
    const whatsappLink = `https://wa.me/5511999999999?text=${encodeURIComponent(`Oi! Acabei de me cadastrar no MEI Fácil, meu nome é ${formData.name}.`)}`

    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-brand-off-white p-6 text-center animate-in fade-in duration-500">
        <div className="animate-bounce mb-6">
          <CheckCircle2 className="w-20 h-20 text-brand-green" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">Tudo pronto!</h2>
        
        {isFromWhatsApp ? (
          <>
            <p className="text-gray-500 mb-10">Sua conta foi sincronizada com sucesso. Como você já usa nosso assistente no WhatsApp, pode continuar registrando tudo por lá!</p>
            <button 
              onClick={() => navigate({ to: '/dashboard', replace: true })}
              className="w-full bg-brand-green text-white py-5 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all"
            >
              Ir para o Dashboard
            </button>
          </>
        ) : (
          <>
            <p className="text-gray-500 mb-10">Sua conta foi configurada com sucesso. Agora, ative seu assistente para começar a lançar gastos.</p>
            <div className="w-full space-y-4">
              <a 
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full bg-brand-green text-white py-5 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all"
              >
                <MessageSquare className="w-6 h-6" />
                Ativar Assistente WhatsApp
              </a>
              
              <button 
                onClick={() => navigate({ to: '/dashboard', replace: true })}
                className="w-full py-4 text-gray-400 font-bold text-sm hover:text-gray-600 transition-colors"
              >
                Pular e ir para o Dashboard
              </button>
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-brand-off-white max-w-[420px] mx-auto pb-24">
      {/* Progress Bar */}
      <div className="p-6">
        <div className="flex gap-2 mb-8">
          {[0, 1, 2].map((s) => (
            <div 
              key={s}
              className={`h-1 flex-1 rounded-full transition-all ${s <= currentStep ? 'bg-brand-green' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {currentStep === 0 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-serif font-bold text-gray-900 leading-tight">
              Vamos nos conhecer
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Qual é o seu WhatsApp?</label>
                <div className="space-y-2">
                  <input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="Ex: 11999998888"
                    className={`w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none transition-all`}
                  />
                  <p className="text-[10px] text-gray-400">Somente números com DDD. Essencial para o assistente.</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Qual é o seu nome?</label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Sandra"
                    readOnly={initialNome !== null}
                    className={`w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none transition-all ${initialNome !== null ? 'opacity-70 bg-gray-50' : ''}`}
                  />
                  {initialNome !== null && (
                    <p className="text-xs font-bold text-brand-green flex items-center gap-1">
                      <span>✓</span> Preenchido pelo WhatsApp
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-serif font-bold text-gray-900 leading-tight">
              Sua principal atividade
            </h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'beauty', label: 'Beleza', icon: '✂️' },
                  { id: 'construction', label: 'Construção', icon: '🔧' },
                  { id: 'food', label: 'Alimentação', icon: '🍽️' },
                  { id: 'fitness', label: 'Fitness', icon: '💪' },
                  { id: 'transport', label: 'Transporte', icon: '🚗' },
                  { id: 'cleaning', label: 'Limpeza', icon: '🧹' },
                  { id: 'commerce', label: 'Comércio', icon: '📦' },
                  { id: 'tech', label: 'Tecnologia', icon: '💻' },
                  { id: 'other', label: 'Outro', icon: '➕' },
                ].map((item) => (
                  <button
                    key={item.id}
                    disabled={initialAtividade !== null}
                    onClick={() => setFormData({ ...formData, activity: item.label })}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-sm ${formData.activity === item.label ? 'border-brand-green bg-green-50 text-brand-green font-medium' : 'border-gray-100 bg-white text-gray-600'} ${initialAtividade !== null ? 'cursor-default' : ''}`}
                  >
                    <span className="text-xl mb-1">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
              {initialAtividade !== null && (
                <p className="text-xs font-bold text-brand-green flex items-center gap-1">
                  <span>✓</span> Preenchido pelo WhatsApp
                </p>
              )}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-serif font-bold text-gray-900 leading-tight">
              Sobre seu MEI
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Seu CNPJ</label>
                <input 
                  type="text" 
                  value={formData.cnpj}
                  onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                  placeholder="00.000.000/0000-00"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none"
                />
                <span className="text-xs text-gray-400 mt-1 block">Opcional — preencha depois</span>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">Tipo de atividade</label>
                {[
                  { id: 'servico', label: 'Prestador de serviços', price: 'R$80,90/mês' },
                  { id: 'comercio', label: 'Comércio', price: 'R$76,90/mês' },
                  { id: 'comercio_servico', label: 'Comércio e serviços', price: 'R$81,90/mês' },
                ].map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setFormData({ ...formData, activityType: type.id })}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${formData.activityType === type.id ? 'border-brand-green bg-green-50 text-brand-green' : 'border-gray-100 bg-white text-gray-600'}`}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.activityType === type.id ? 'border-brand-green bg-brand-green' : 'border-gray-300'}`}>
                        {formData.activityType === type.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="font-medium">{type.label}</span>
                    </div>
                    <span className="text-sm opacity-60">{type.price}</span>
                  </button>
                ))}
                <p className="text-xs text-gray-400">Isso define o valor do seu DAS mensal</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dia de vencimento do DAS</label>
                <input 
                  type="number" 
                  value={formData.dasDueDay}
                  onChange={(e) => setFormData({ ...formData, dasDueDay: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-brand-off-white border-t border-gray-100 max-w-[420px] mx-auto flex gap-3">
        {currentStep > initialStep && (
          <button 
            onClick={handleBack}
            className="flex-1 bg-white border border-gray-200 py-4 rounded-2xl font-bold text-gray-600 shadow-sm transition-all active:scale-95"
          >
            Voltar
          </button>
        )}
        <button 
          onClick={handleNext}
          disabled={isFinishing}
          className={`bg-brand-green text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-200 transition-all active:scale-95 disabled:opacity-50 ${currentStep === 0 ? 'w-full' : 'flex-[2]'}`}
        >
          {isFinishing ? 'Concluindo...' : currentStep === 2 ? 'Concluir configuração →' : 'Continuar'}
        </button>
      </div>
    </div>
  )
}
