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
  
  const { data: transactions } = useSuspenseQuery({
    queryKey: ['transactions', user?.id],
    queryFn: () => getTransactions(user!.id, 500)
  })

  const [timeRange, setTimeRange] = useState<'3m' | '6m' | '12m'>('6m')

  // Process data for monthly comparison
  const monthlyData = useMemo(() => {
    const data: Record<string, { month: string, entradas: number, saidas: number, monthKey: string }> = {}
    const monthsToShow = timeRange === '3m' ? 3 : timeRange === '6m' ? 6 : 12
    
    const today = new Date()
    for (let i = monthsToShow - 1; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
      const key = d.toISOString().slice(0, 7)
      data[key] = {
        month: d.toLocaleString('pt-BR', { month: 'short' }).toUpperCase(),
        entradas: 0,
        saidas: 0,
        monthKey: key
      }
    }

    transactions?.forEach((t: any) => {
      const key = t.data?.slice(0, 7)
      if (data[key]) {
        if (t.tipo === 'entrada') data[key].entradas += Number(t.valor)
        else data[key].saidas += Number(t.valor)
      }
    })

    return Object.values(data)
  }, [transactions, timeRange])

  // Process data for category distribution
  const categoryData = useMemo(() => {
    const incomeCats: Record<string, number> = {}
    const expenseCats: Record<string, number> = {}

    transactions?.forEach((t: any) => {
      const cat = t.categoria || 'Outros'
      if (t.tipo === 'entrada') {
        incomeCats[cat] = (incomeCats[cat] || 0) + Number(t.valor)
      } else {
        expenseCats[cat] = (expenseCats[cat] || 0) + Number(t.valor)
      }
    })

    const income = Object.entries(incomeCats).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
    const expenses = Object.entries(expenseCats).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    return { income, expenses }
  }, [transactions])

  const totalIncome = monthlyData.reduce((acc, curr) => acc + curr.entradas, 0)
  const totalExpenses = monthlyData.reduce((acc, curr) => acc + curr.saidas, 0)
  const avgProfit = (totalIncome - totalExpenses) / monthlyData.length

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
        {/* Time Range Selector */}
        <div className="flex p-1 bg-white rounded-2xl border border-gray-100 shadow-sm">
          {(['3m', '6m', '12m'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                timeRange === range ? 'bg-brand-green text-white shadow-md' : 'text-gray-400'
              }`}
            >
              {range === '3m' ? '3 meses' : range === '6m' ? '6 meses' : '1 ano'}
            </button>
          ))}
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50">
            <div className="w-8 h-8 bg-green-50 rounded-xl flex items-center justify-center text-brand-green mb-3">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Entradas</p>
            <p className="text-lg font-bold text-brand-green">R$ {totalIncome.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50">
            <div className="w-8 h-8 bg-red-50 rounded-xl flex items-center justify-center text-brand-coral mb-3">
              <TrendingDown className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Saídas</p>
            <p className="text-lg font-bold text-brand-coral">R$ {totalExpenses.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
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
      </div>
    </div>
  )
}
