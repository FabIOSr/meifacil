import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { TransactionModal } from '../components/TransactionModal'
import { BillingChart } from '../components/BillingChart'
import { FileDown, Lock, ChevronLeft, ChevronRight } from 'lucide-react'
import { generateMonthlyReport } from '../lib/pdf'
import { getTransactions } from '../lib/queries'

export const Route = createFileRoute('/dashboard')({
  component: DashboardRoute,
})

function DashboardRoute() {
  return (
    <AuthGuard>
      <DashboardPage />
    </AuthGuard>
  )
}

const WhatsAppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.94 3.659 1.437 5.634 1.437h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
)

function DashboardPage() {
  const { profile, user } = useAuth()
  
  // Fetch real transactions from Supabase
  const { data: transactions } = useSuspenseQuery({
    queryKey: ['transactions', user?.id],
    queryFn: () => getTransactions(user!.id, 100)
  })
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [initialType, setInitialType] = useState<'entrada' | 'saida'>('entrada')

  // Month selection state
  const availableMonths = useMemo(() => {
    const months = new Set<string>()
    const current = new Date().toISOString().slice(0, 7)
    months.add(current)
    
    transactions?.forEach((t: any) => {
      if (t.data) months.add(t.data.slice(0, 7))
    })
    
    return Array.from(months).sort((a, b) => a.localeCompare(b))
  }, [transactions])

  const [selectedMonthIndex, setSelectedMonthIndex] = useState(availableMonths.length - 1)
  const selectedMonth = availableMonths[selectedMonthIndex]

  const formatMonthName = (monthKey: string) => {
    if (!monthKey) return ''
    const [year, month] = monthKey.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, 1)
    const name = date.toLocaleDateString('pt-BR', { month: 'long' })
    return name.charAt(0).toUpperCase() + name.slice(1)
  }

  const prevMonth = availableMonths[selectedMonthIndex - 1]
  const nextMonth = availableMonths[selectedMonthIndex + 1]

  const income = transactions
    ?.filter((t: any) => {
      const tMonth = t.data?.slice(0, 7)
      return t.tipo === 'entrada' && tMonth === selectedMonth
    })
    .reduce((acc: number, t: any) => acc + Number(t.valor), 0) || 0
  
  const expenses = transactions
    ?.filter((t: any) => {
      const tMonth = t.data?.slice(0, 7)
      return t.tipo === 'saida' && tMonth === selectedMonth
    })
    .reduce((acc: number, t: any) => acc + Number(t.valor), 0) || 0

  const balance = income - expenses
  const annualLimit = Number(profile?.faturamento_limite) || 81000
  const limitUsed = transactions
    ?.filter((t: any) => t.tipo === 'entrada')
    .reduce((acc: number, t: any) => acc + Number(t.valor), 0) || 0
  const limitRemaining = annualLimit - limitUsed
  const limitPercentage = (limitUsed / annualLimit) * 100

  const dasDueDay = profile?.dia_vencimento_das || 20
  const today = new Date()
  const dasDate = new Date(today.getFullYear(), today.getMonth(), dasDueDay)
  const diffTime = dasDate.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  const dasDueSoon = diffDays <= 7 && diffDays >= 0
  const dasAmount = profile?.tipo_activity === 'comercio' ? 76.90 : 80.90

  const isDashboardEmpty = transactions?.length === 0

  return (
    <div className="flex flex-col min-h-screen bg-brand-off-white max-w-[420px] mx-auto pb-24">
      {/* Top Bar */}
      <header className="p-6 flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm font-medium">Bom dia,</p>
          <h1 className="text-xl font-serif font-bold text-gray-900">{profile?.nome?.split(' ')[0] || profile?.name?.split(' ')[0] || 'Empreendedor'} 👋</h1>
        </div>
        <Link to="/perfil" className="w-10 h-10 bg-brand-green rounded-full flex items-center justify-center text-white font-bold border-2 border-white shadow-sm overflow-hidden">
          {profile?.image ? <img src={profile.image} alt="Avatar" className="w-full h-full object-cover" /> : (profile?.nome?.[0] || profile?.name?.[0] || 'E')}
        </Link>
      </header>

      {/* Month Selector */}
      <div className="px-6 mb-6">
        <div className="flex items-center justify-between bg-white/50 p-1 rounded-full border border-gray-100 relative h-12">
          <button 
            onClick={() => prevMonth && setSelectedMonthIndex(i => i - 1)}
            disabled={!prevMonth}
            className={`px-4 h-full flex items-center text-xs font-bold transition-opacity ${prevMonth ? 'text-gray-400 opacity-100 active:opacity-60' : 'opacity-0 pointer-events-none'}`}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            {formatMonthName(prevMonth)}
          </button>
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-brand-green text-white px-6 py-2 rounded-full text-sm font-bold shadow-md shadow-green-100">
              {formatMonthName(selectedMonth)}
            </div>
          </div>

          <button 
            onClick={() => nextMonth && setSelectedMonthIndex(i => i + 1)}
            disabled={!nextMonth}
            className={`px-4 h-full flex items-center text-xs font-bold transition-opacity ${nextMonth ? 'text-gray-400 opacity-100 active:opacity-60' : 'opacity-0 pointer-events-none'}`}
          >
            {formatMonthName(nextMonth)}
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>

      <div className="px-6 space-y-6 overflow-y-auto flex-1">
        {isDashboardEmpty ? (
          /* HIGH IMPACT EMPTY STATE */
          <div className="bg-white rounded-[32px] p-8 text-center space-y-6 border border-gray-50 shadow-sm animate-in fade-in zoom-in-95 duration-500 my-4">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-5xl animate-bounce">🚀</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-bold text-gray-900">Seu Dashboard está pronto para crescer!</h2>
              <p className="text-sm text-gray-400 leading-relaxed">
                Comece registrando sua primeira venda ou um gasto hoje mesmo para ver a mágica acontecer.
              </p>
            </div>
            
            <div className="pt-4 space-y-3">
              <button 
                onClick={() => {
                  setInitialType('entrada')
                  setIsModalOpen(true)
                }}
                className="w-full bg-brand-green text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                + Lançar primeira venda
              </button>
              <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">ou</p>
              <Link 
                to="/whatsapp"
                className="w-full bg-[#25D366]/10 text-[#128C7E] py-4 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <WhatsAppIcon />
                Usar assistente no WhatsApp
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Balance Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border-l-4 border-brand-green">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Saldo do mês</p>
              <h2 className="text-4xl font-serif font-bold text-gray-900 mb-6">R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-green-50 rounded-full flex items-center justify-center text-brand-green mt-0.5">↑</div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Entradas</p>
                    <p className="text-sm font-bold text-brand-green">R$ {income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-red-50 rounded-full flex items-center justify-center text-brand-coral mt-0.5">↓</div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Saídas</p>
                    <p className="text-sm font-bold text-brand-coral">R$ {expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Billing Chart */}
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <h3 className="font-serif font-bold text-gray-900">Desempenho</h3>
                <Link to="/analises" className="text-brand-green text-sm font-bold">Ver análises →</Link>
              </div>
              <BillingChart transactions={transactions || []} />
            </div>
          </>
        )}

        {/* The rest of the common components (PDF, Limit, DAS) */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-2xl flex items-center justify-center text-brand-green">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Relatório Mensal</p>
              <p className="text-[10px] text-gray-400">Exportar lançamentos em PDF</p>
            </div>
          </div>
          {profile?.plano === 'pro' ? (
            <button 
              onClick={() => generateMonthlyReport({
                userName: profile?.nome || profile?.name || 'Empreendedor',
                month: formatMonthName(selectedMonth),
                transactions: transactions || [],
                income,
                expenses,
                balance
              })}
              className="bg-brand-green text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-green-100 active:scale-95 transition-all"
            >
              Gerar PDF
            </button>
          ) : (
            <Link 
              to="/perfil"
              className="flex items-center gap-1.5 bg-gray-100 text-gray-400 px-4 py-2 rounded-xl text-xs font-bold opacity-70"
            >
              <Lock className="w-3 h-3" />
              Pro
            </Link>
          )}
        </div>

        {/* Annual Limit Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Limite anual MEI</p>
            <p className="text-[10px] font-bold text-gray-400">DE R$ {annualLimit.toLocaleString('pt-BR')}</p>
          </div>
          
          <div className="mb-2">
            <p className="text-lg font-bold text-gray-900 leading-none mb-3">R$ {limitUsed.toLocaleString('pt-BR')} faturados</p>
            <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${limitPercentage > 80 ? 'bg-brand-amber' : 'bg-brand-green'}`}
                style={{ width: `${Math.min(limitPercentage, 100)}%` }}
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">Faltam R$ {limitRemaining.toLocaleString('pt-BR')} para o limite</p>
        </div>

        {/* DAS Alert */}
        {dasDueSoon ? (
          <div className="bg-amber-50 border border-amber-100 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-amber-100">
              📅
            </div>
            <div className="flex-1">
              <p className="text-brand-amber font-bold text-sm">DAS vence em {diffDays} dias</p>
              <p className="text-amber-700/70 text-xs">R$ {dasAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <button className="text-brand-amber text-xs font-bold underline underline-offset-4">Ver como pagar</button>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-100 rounded-3xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm border border-green-100">
              ✓
            </div>
            <div className="flex-1">
              <p className="text-brand-green font-bold text-sm">DAS em dia</p>
              <p className="text-green-700/70 text-xs">Próximo vence dia {dasDueDay}</p>
            </div>
          </div>
        )}

        {/* Recent Transactions */}
        <div className="space-y-4 pb-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-gray-900">Últimos lançamentos</h3>
            <Link to="/historico" className="text-brand-green text-sm font-bold">Ver todos →</Link>
          </div>
          
          <div className="bg-white rounded-3xl shadow-sm overflow-hidden divide-y divide-gray-50">
            {transactions?.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-gray-400 text-sm">Nenhum lançamento recente</p>
              </div>
            ) : (
              transactions?.slice(0, 5).map((t: any) => (
                <div key={t.id} className="p-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${t.tipo === 'entrada' ? 'bg-green-50 text-brand-green' : 'bg-red-50 text-brand-coral'}`}>
                    {t.tipo === 'entrada' ? '↑' : '↓'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{t.descricao || 'Sem descrição'}</p>
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">{t.data}</p>
                  </div>
                  <p className={`text-sm font-bold whitespace-nowrap ${t.tipo === 'entrada' ? 'text-brand-green' : 'text-brand-coral'}`}>
                    {t.tipo === 'entrada' ? '+' : '-'} R$ {Number(t.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* FAB */}
      <button 
        onClick={() => {
          setInitialType('entrada')
          setIsModalOpen(true)
        }}
        className="fixed bottom-24 right-6 w-14 h-14 bg-brand-green rounded-full flex items-center justify-center text-white text-3xl shadow-lg shadow-green-200 z-40 active:scale-95 transition-all animate-pulse"
      >
        +
      </button>

      {/* Transaction Sheet */}
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialType={initialType}
      />

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-gray-100 flex items-center justify-around px-4 z-40 max-w-[420px] mx-auto">
        <Link to="/dashboard" className="flex flex-col items-center gap-1 text-brand-green">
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
        <Link to="/perfil" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">👤</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
        </Link>
      </nav>
    </div>
  )
}
