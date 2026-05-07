import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Search, Lock as LucideLock, MessageSquare, Monitor } from 'lucide-react'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { TransactionModal } from '../components/TransactionModal'
import { getTransactions } from '../lib/queries'
import { getIconForCategory } from '../lib/iconMapper'

export const Route = createFileRoute('/historico')({
  component: HistoricoRoute,
})

function HistoricoRoute() {
  return (
    <AuthGuard>
      <HistoricoPage />
    </AuthGuard>
  )
}

function HistoricoPage() {
  const { user, profile } = useAuth()
  const isPro = profile?.plano === 'pro'

  const { data: transactions } = useSuspenseQuery({
    queryKey: ['transactions', user?.id],
    queryFn: () => getTransactions(user!.id, 1000)
  })
  
  const [displayLimit, setDisplayLimit] = useState(20)
  const [filter, setFilter] = useState<'all' | 'entrada' | 'saida'>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [search, setSearch] = useState('')

  const allTransactions = transactions || []

  // Extract unique categories from all transactions and normalize them
  const categories = useMemo(() => {
    const cats = new Set<string>()
    allTransactions.forEach((t: any) => {
      if (t.categoria) {
        // Normalize to Capitalized Case for the UI
        const normalized = t.categoria.trim().charAt(0).toUpperCase() + t.categoria.trim().slice(1).toLowerCase()
        cats.add(normalized)
      }
    })
    return Array.from(cats).sort()
  }, [allTransactions])

  // Month selection state
  const availableMonths = useMemo(() => {
    const months = new Set<string>()
    const current = new Date().toISOString().slice(0, 7)
    months.add(current)
    
    allTransactions?.forEach((t: any) => {
      if (t.data) months.add(t.data.slice(0, 7))
    })
    
    return Array.from(months).sort((a, b) => a.localeCompare(b))
  }, [allTransactions])

  const [selectedMonthIndex, setSelectedMonthIndex] = useState(availableMonths.length - 1)
  const selectedMonth = availableMonths[selectedMonthIndex]

  // Filter logic (Search, Category, Type, Month) applied BEFORE limit for functional correctness
  const filteredTotal = useMemo(() => {
    return allTransactions.filter((t: any) => {
      const matchesMonth = t.data?.startsWith(selectedMonth)
      const matchesFilter = filter === 'all' || t.tipo === filter
      
      const normalizedTransCat = t.categoria ? (t.categoria.trim().charAt(0).toUpperCase() + t.categoria.trim().slice(1).toLowerCase()) : ''
      const matchesCategory = selectedCategory === 'all' || normalizedTransCat === selectedCategory
      
      const matchesSearch = (t.descricao || '').toLowerCase().includes(search.toLowerCase())
      return matchesMonth && matchesFilter && matchesCategory && matchesSearch
    })
  }, [allTransactions, selectedMonth, filter, selectedCategory, search])

  // Apply visual limits
  const maxPossible = isPro ? filteredTotal.length : Math.min(filteredTotal.length, 30)

  const formatMonthName = (monthKey: string) => {
    if (!monthKey) return ''
    const [year, month] = monthKey.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, 1)
    const name = date.toLocaleDateString('pt-BR', { month: 'long' })
    return name.charAt(0).toUpperCase() + name.slice(1)
  }

  const prevMonth = availableMonths[selectedMonthIndex - 1]
  const nextMonth = availableMonths[selectedMonthIndex + 1]

  const filteredTransactions = filteredTotal.slice(0, Math.min(displayLimit, maxPossible))
  
  const hasMore = displayLimit < maxPossible

  const income = filteredTotal
    ?.filter((t: any) => t.tipo === 'entrada')
    .reduce((acc: number, t: any) => acc + Number(t.valor), 0) || 0
  
  const expenses = filteredTotal
    ?.filter((t: any) => t.tipo === 'saida')
    .reduce((acc: number, t: any) => acc + Number(t.valor), 0) || 0

  const balance = income - expenses

  // Group by date
  const grouped = filteredTransactions?.reduce((acc: any, t: any) => {
    const date = t.data
    if (!acc[date]) acc[date] = []
    acc[date].push(t)
    return acc
  }, {})

  const [selectedTransaction, setSelectedTransaction] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleEdit = (t: any) => {
    setSelectedTransaction(t)
    setIsModalOpen(true)
  }

  const getDisplayTime = (t: any) => {
    if (!t) return null
    if (t.hora && t.hora !== '00:00') return t.hora
    
    if (t.created_at && t.data) {
      const createdDate = new Date(t.created_at).toISOString().split('T')[0]
      if (createdDate === t.data) {
        return new Date(t.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      }
    }
    return null
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-24">
      {/* Header */}
      <header className="sticky top-0 bg-[#FDFCF6]/80 backdrop-blur-md z-30 p-6 flex items-center justify-between">
        <Link to="/dashboard" className="text-gray-400">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="font-serif font-bold text-xl text-[#1A1A1A]">Histórico</h1>
        <div className="w-6 h-6" />
      </header>

      {/* Month Selector (Same as Dashboard) */}
      <div className="px-6 mb-4">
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

      {/* Filter Bar */}
      <div className="px-6 mb-6 space-y-4">
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'entrada', label: '↑ Entradas' },
            { id: 'saida', label: '↓ Saídas' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setFilter(p.id as any)}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all border ${filter === p.id ? 'bg-brand-green border-brand-green text-white shadow-md' : 'bg-white border-gray-100 text-gray-400'}`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-2 px-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border shrink-0 ${selectedCategory === 'all' ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-100 text-gray-400'}`}
            >
              Tudo
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border shrink-0 ${selectedCategory === cat ? 'bg-brand-green border-brand-green text-white' : 'bg-white border-gray-100 text-gray-400'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Summary Strip */}
      <div className="p-4">
        <div className="bg-white rounded-3xl p-4 flex justify-between shadow-sm border border-gray-50">
          <div className="text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Entradas</p>
            <p className="text-sm font-bold text-brand-green">R$ {income.toLocaleString('pt-BR')}</p>
          </div>
          <div className="w-px h-8 bg-gray-100 self-center" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Saídas</p>
            <p className="text-sm font-bold text-brand-coral">R$ {expenses.toLocaleString('pt-BR')}</p>
          </div>
          <div className="w-px h-8 bg-gray-100 self-center" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Saldo</p>
            <p className="text-sm font-bold text-gray-900">R$ {balance.toLocaleString('pt-BR')}</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-6 mb-4">
        <div className="relative group">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Buscar lançamento..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-gray-100 focus:border-brand-green/30 focus:ring-4 focus:ring-brand-green/5 outline-none rounded-2xl py-4 pl-12 pr-4 text-sm transition-all shadow-sm"
          />
        </div>
      </div>

      {/* List */}
      <div className="px-6 space-y-6 flex-1">
        {(!grouped || Object.keys(grouped).length === 0) ? (
          <div className="bg-white rounded-[32px] p-10 text-center space-y-6 border border-gray-50 shadow-sm animate-in fade-in zoom-in-95 duration-500 my-4">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2 grayscale opacity-40">
              <span className="text-5xl">📋</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-serif font-bold text-gray-900">Seu histórico está vazio</h2>
              <p className="text-sm text-gray-400 leading-relaxed px-4">
                Quando você começar a lançar seus gastos e vendas, eles aparecerão organizados aqui.
              </p>
            </div>
            
            <div className="pt-4">
              <Link 
                to="/dashboard"
                className="inline-block bg-brand-green text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all"
              >
                Começar a lançar
              </Link>
            </div>
          </div>
        ) : (
          Object.entries(grouped).map(([date, items]: [string, any]) => (
            <div key={date} className="space-y-2">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-2">
                {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' })}
              </h4>
              <div className="bg-white rounded-3xl shadow-sm overflow-hidden divide-y divide-gray-50 border border-gray-50">
                {items.map((t: any) => (
                  <div 
                    key={t.id}
                    onClick={() => handleEdit(t)}
                    className="p-4 flex items-center gap-4 active:bg-gray-50 transition-colors cursor-pointer"
                    >
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${t.tipo === 'entrada' ? 'bg-green-50 text-brand-green' : 'bg-red-50 text-brand-coral'}`}>
                      {(() => {
                        const DynamicIcon = getIconForCategory(t.categoria, t.descricao)
                        return <DynamicIcon className="w-5 h-5" />
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{t.descricao || 'Sem descrição'}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="px-2 py-0.5 bg-gray-100 text-[10px] font-bold text-gray-400 rounded-full uppercase tracking-tight">{t.categoria || 'Outro'}</span>
                        <div className="flex items-center gap-1 opacity-40">
                          {t.origem?.toLowerCase() === 'whatsapp' ? (
                            <MessageSquare className="w-2.5 h-2.5 text-brand-green" />
                          ) : (
                            <Monitor className="w-2.5 h-2.5" />
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold whitespace-nowrap ${t.tipo === 'entrada' ? 'text-brand-green' : 'text-brand-coral'}`}>
                         R$ {t.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      {getDisplayTime(t) && (
                        <p className="text-[10px] text-gray-300 font-medium tracking-tight">{getDisplayTime(t)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
        
        {!isPro && filteredTotal.length > 30 && !hasMore && (
          <div className="bg-gradient-to-b from-transparent to-brand-off-white pt-10 pb-6 text-center -mt-10 relative z-10">
            <div className="bg-white p-6 rounded-3xl shadow-lg border border-amber-100 mx-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="w-10 h-10 bg-amber-50 rounded-2xl flex items-center justify-center text-brand-amber mx-auto mb-3">
                <LucideLock className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">Limite do Plano Gratuito</p>
              <p className="text-[10px] text-gray-500 mb-4">
                Você possui mais {filteredTotal.length - 30} lançamentos ocultos neste filtro. 
                Assine o PRO para histórico ilimitado.
              </p>
              <Link to="/assinatura" className="inline-block bg-brand-green text-white px-8 py-3 rounded-2xl font-bold text-xs shadow-md shadow-green-100">Ver Planos PRO</Link>
            </div>
          </div>
        )}
        
        {hasMore && (
          <button 
            onClick={() => setDisplayLimit(prev => prev + 20)}
            className="w-full py-6 text-brand-green font-bold text-sm active:scale-95 transition-all"
          >
            Carregar mais antigos...
          </button>
        )}
      </div>

      {/* Edit Modal */}
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false)
          setSelectedTransaction(null)
        }}
        transaction={selectedTransaction}
      />

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-white border-t border-gray-100 flex items-center justify-around px-4 z-40 max-w-[420px] mx-auto">
        <Link to="/dashboard" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">🏠</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Início</span>
        </Link>
        <Link to="/historico" className="flex flex-col items-center gap-1 text-brand-green">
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
