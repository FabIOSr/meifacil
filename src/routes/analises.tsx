import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { getTransactions } from '../lib/queries'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts'
import { ChevronLeft, TrendingUp, TrendingDown, Wallet, Calendar, Lock as LucideLock } from 'lucide-react'

export const Route = createFileRoute('/analises')({
  component: AnalisesRoute,
})

function AnalisesRoute() {
  return (
    <AuthGuard>
      <AnalisesPage />
    </AuthGuard>
  )
}

const COLORS = ['#2A9D54', '#FF7043', '#42A5F5', '#AB47BC', '#FFA726', '#26A69A', '#78909C']

function AnalisesPage() {
  const { user, profile } = useAuth()
  const isPro = profile?.plano === 'pro'
  
  const [timeRange, setTimeRange] = useState<'3m' | '6m' | '12m' | 'custom'>('6m')
  const [customDates, setCustomDates] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  })

  // Calculate start date based on range
  const computedStartDate = useMemo(() => {
    if (timeRange === 'custom') return customDates.start
    const months = timeRange === '3m' ? 3 : timeRange === '6m' ? 6 : 12
    const d = new Date()
    d.setMonth(d.getMonth() - months)
    return d.toISOString().split('T')[0]
  }, [timeRange, customDates.start])

  const { data: transactions } = useSuspenseQuery({
    queryKey: ['transactions', user?.id, timeRange, computedStartDate, customDates.end],
    queryFn: () => getTransactions(user!.id, 1000, computedStartDate, timeRange === 'custom' ? customDates.end : undefined)
  })

  // Process data for monthly comparison
  const monthlyData = useMemo(() => {
    const data: Record<string, { month: string, entradas: number, saidas: number, monthKey: string }> = {}
    
    // Determine the extent of the months to display
    const start = new Date(computedStartDate)
    const end = timeRange === 'custom' ? new Date(customDates.end) : new Date()
    
    // Fill all months between start and end
    let current = new Date(start.getFullYear(), start.getMonth(), 1)
    const last = new Date(end.getFullYear(), end.getMonth(), 1)
    
    while (current <= last) {
      const key = current.toISOString().slice(0, 7)
      data[key] = {
        month: current.toLocaleString('pt-BR', { month: 'short' }).toUpperCase(),
        entradas: 0,
        saidas: 0,
        monthKey: key
      }
      current.setMonth(current.getMonth() + 1)
    }

    transactions?.forEach((t: any) => {
      const key = t.data?.slice(0, 7)
      if (data[key]) {
        if (t.tipo === 'entrada') data[key].entradas += Number(t.valor)
        else data[key].saidas += Number(t.valor)
      }
    })

    return Object.values(data)
  }, [transactions, computedStartDate, customDates.end, timeRange])

  // Process data for category distribution
  const categoryData = useMemo(() => {
    const incomeCats: Record<string, number> = {}
    const expenseCats: Record<string, number> = {}
    let totalIn = 0
    let totalOut = 0

    transactions?.forEach((t: any) => {
      const cat = t.categoria || 'Outros'
      const val = Number(t.valor)
      if (t.tipo === 'entrada') {
        incomeCats[cat] = (incomeCats[cat] || 0) + val
        totalIn += val
      } else {
        expenseCats[cat] = (expenseCats[cat] || 0) + val
        totalOut += val
      }
    })

    const income = Object.entries(incomeCats).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
    
    const expenses = Object.entries(expenseCats).map(([name, value]) => {
      const percentage = totalIn > 0 ? (value / totalIn) * 100 : 0
      return { name, value, percentage }
    })
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value)

    return { income, expenses, totalIn, totalOut }
  }, [transactions])

  const totalIncome = categoryData.totalIn
  const totalExpenses = categoryData.totalOut
  const avgProfit = monthlyData.length > 0 ? (totalIncome - totalExpenses) / monthlyData.length : 0

  const CATEGORY_COLORS = [
    '#FF7043', // Coral
    '#FFA726', // Amber
    '#42A5F5', // Blue
    '#AB47BC', // Violet
    '#26A69A', // Teal
    '#78909C', // Slate
    '#FFCA28', // Yellow
    '#5C6BC0', // Indigo
  ]

  const isAnalisesEmpty = transactions?.length === 0

  return (
    <div className="flex flex-col min-h-screen bg-brand-off-white max-w-[420px] mx-auto pb-10">
      {/* Header */}
      <header className="p-6 flex items-center gap-4">
        <Link to="/dashboard" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-gray-50 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-gray-900">Análises</h1>
      </header>

      <div className="px-6 space-y-6">
        {isAnalisesEmpty ? (
          <div className="bg-white rounded-[32px] p-10 text-center space-y-6 border border-gray-50 shadow-sm animate-in fade-in zoom-in-95 duration-500 my-4">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-5xl">📊</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-serif font-bold text-gray-900">Gráficos em construção</h2>
              <p className="text-sm text-gray-400 leading-relaxed">
                Para gerarmos suas análises de desempenho, precisamos de pelo menos um lançamento no sistema.
              </p>
            </div>
            
            <div className="pt-4">
              <Link 
                to="/dashboard"
                className="inline-block bg-brand-green text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all"
              >
                Registrar agora
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Time Range Selector */}
            <div className="space-y-4">
              <div className="flex p-1 bg-white rounded-2xl border border-gray-100 shadow-sm">
            {(['3m', '6m', '12m', 'custom'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`flex-1 py-2 text-[10px] font-bold rounded-xl transition-all relative ${
                  timeRange === range ? 'bg-brand-green text-white shadow-md' : 'text-gray-400'
                }`}
              >
                {range === '3m' ? '3 meses' : range === '6m' ? '6 meses' : range === '12m' ? '1 ano' : 'Custom'}
                {range === 'custom' && !isPro && <LucideLock className="w-2 h-2 absolute top-1 right-1" />}
              </button>
            ))}
          </div>

          {timeRange === 'custom' && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              {isPro ? (
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Início</label>
                    <input 
                      type="date" 
                      value={customDates.start}
                      onChange={(e) => setCustomDates(prev => ({ ...prev, start: e.target.value }))}
                      className="w-full text-xs font-bold text-gray-700 outline-none"
                    />
                  </div>
                  <div className="w-px h-8 bg-gray-100" />
                  <div className="flex-1">
                    <label className="block text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Fim</label>
                    <input 
                      type="date" 
                      value={customDates.end}
                      onChange={(e) => setCustomDates(prev => ({ ...prev, end: e.target.value }))}
                      className="w-full text-xs font-bold text-gray-700 outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 text-center">
                   <p className="text-[10px] font-bold text-amber-800">Filtro personalizado disponível apenas no <span className="text-brand-green">Plano PRO</span></p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50">
            <div className="w-8 h-8 bg-green-50 rounded-xl flex items-center justify-center text-brand-green mb-3">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Entradas</p>
            <p className="text-lg font-bold text-brand-green">R$ {totalIncome.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50">
            <div className="w-8 h-8 bg-red-50 rounded-xl flex items-center justify-center text-brand-coral mb-3">
              <TrendingDown className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Saídas</p>
            <p className="text-lg font-bold text-brand-coral">R$ {totalExpenses.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
        </div>

        {/* PESO DAS DESPESAS Card (NEW) */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-serif font-bold text-gray-900">Distribuição de Saídas</h3>
              <p className="text-[10px] text-gray-400 font-medium">Peso de cada gasto sobre o faturamento</p>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Ref. Entradas</p>
              <p className="text-sm font-bold text-brand-green">R$ {totalIncome.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
            </div>
          </div>

          <div className={`space-y-5 ${!isPro ? 'blur-md pointer-events-none grayscale opacity-30' : ''}`}>
            {categoryData.expenses.length === 0 ? (
              <div className="py-4 text-center text-gray-400 text-xs italic">Nenhuma saída registrada no período</div>
            ) : (
              categoryData.expenses.map((cat, index) => {
                const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length]
                const percentage = Math.min(cat.percentage, 100).toFixed(1)
                
                return (
                  <div key={cat.name} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-xs font-bold text-gray-700">{cat.name}</span>
                      <span className="text-xs font-bold text-gray-900">R$ {cat.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="w-full h-6 bg-gray-50 rounded-full overflow-hidden relative border border-gray-100/50">
                      <div 
                        className="h-full transition-all duration-1000 ease-out flex items-center justify-center"
                        style={{ 
                          width: `${Math.max(Number(percentage), 10)}%`, 
                          backgroundColor: color,
                          boxShadow: `inset 0 2px 4px ${color}44`
                        }}
                      >
                        <span className="text-[10px] font-bold text-white drop-shadow-sm">
                          {cat.percentage.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {!isPro && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10 bg-white/40">
              <div className="w-12 h-12 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green mb-3">
                <LucideLock className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">Análise de Peso PRO</p>
              <p className="text-[10px] text-gray-500 mb-4">Descubra quanto cada categoria consome do seu faturamento.</p>
              <Link to="/assinatura" className="bg-brand-green text-white px-6 py-2 rounded-full text-xs font-bold shadow-md">Liberar Agora</Link>
            </div>
          )}
        </div>

        {/* Bar Chart: Comparison */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-4 h-4 text-brand-green" />
            <h3 className="font-serif font-bold text-gray-900">Entradas vs Saídas</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 'bold' }}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8f9fa', radius: 8 }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', fontSize: '12px' }}
                />
                <Bar dataKey="entradas" fill="#2A9D54" radius={[4, 4, 0, 0]} name="Entradas" />
                <Bar dataKey="saidas" fill="#FF7043" radius={[4, 4, 0, 0]} name="Saídas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profit Trend */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50">
          <div className="flex items-center gap-2 mb-6">
            <Wallet className="w-4 h-4 text-brand-green" />
            <h3 className="font-serif font-bold text-gray-900">Evolução do Lucro</h3>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData.map(d => ({ ...d, lucro: d.entradas - d.saidas }))}>
                <defs>
                  <linearGradient id="colorLucro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2A9D54" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2A9D54" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', fontSize: '12px' }}
                  formatter={(value: any) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, 'Lucro']}
                />
                <Area type="monotone" dataKey="lucro" stroke="#2A9D54" strokeWidth={3} fillOpacity={1} fill="url(#colorLucro)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
            <p className="text-xs text-gray-500 font-medium">Lucro médio mensal</p>
            <p className="text-lg font-bold text-gray-900">R$ {avgProfit.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
        </div>

        {/* Pie Chart: Expenses Categories */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 relative overflow-hidden">
          <h3 className="font-serif font-bold text-gray-900 mb-6">Gastos por Categoria</h3>
          <div className={`h-64 w-full ${!isPro ? 'blur-md pointer-events-none grayscale' : ''}`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData.expenses}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.expenses.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {!isPro && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 p-6 text-center z-10">
              <div className="w-12 h-12 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green mb-3">
                <LucideLock className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">Recurso Exclusivo PRO</p>
              <p className="text-[10px] text-gray-500 mb-4">Veja exatamente onde você está gastando seu dinheiro.</p>
              <Link to="/assinatura" className="bg-brand-green text-white px-6 py-2 rounded-full text-xs font-bold shadow-md">Fazer Upgrade</Link>
            </div>
          )}
        </div>

        {/* Pie Chart: Income Categories */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 relative overflow-hidden">
          <h3 className="font-serif font-bold text-gray-900 mb-6">Fontes de Receita</h3>
          <div className={`h-64 w-full ${!isPro ? 'blur-md pointer-events-none grayscale' : ''}`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData.income}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.income.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {!isPro && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 p-6 text-center z-10">
              <div className="w-12 h-12 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green mb-3">
                <LucideLock className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">Recurso Exclusivo PRO</p>
              <p className="text-[10px] text-gray-500 mb-4">Analise suas fontes de renda de forma detalhada.</p>
              <Link to="/assinatura" className="bg-brand-green text-white px-6 py-2 rounded-full text-xs font-bold shadow-md">Fazer Upgrade</Link>
            </div>
          )}
        </div>
      </>
    )}
  </div>
</div>
)
}
