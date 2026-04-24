import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../convex/_generated/api'
import { AuthGuard, useAuth } from '../components/AuthGuard'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts'
import { useMemo, useState } from 'react'
import { ChevronLeft, TrendingUp, DollarSign, Lock, Sparkles, ArrowRight } from 'lucide-react'

export const Route = createFileRoute('/analises')({
  component: () => (
    <AuthGuard>
      <AnalisesPage />
    </AuthGuard>
  ),
})

const COLORS = ['#2A9D54', '#FF5C5C', '#F4A261', '#264653', '#E9C46A', '#8D99AE']

function AnalisesPage() {
  const { profile } = useAuth()
  const isPro = profile?.plano === 'pro'
  
  const { data: transactions } = useSuspenseQuery(convexQuery(api.transactions.list, { limit: 1000 }))
  const [timeRange, setTimeRange] = useState<'6m' | '1y'>('6m')

  // Data for Evolution Chart (Area Chart)
  const evolutionData = useMemo(() => {
    const months: any[] = []
    const today = new Date()
    const count = timeRange === '6m' ? 6 : 12
    
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
      months.push({
        name: d.toLocaleString('pt-BR', { month: 'short' }),
        monthKey: d.toISOString().slice(0, 7),
        entrada: 0,
        saida: 0,
      })
    }

    transactions.forEach((t) => {
      const tMonth = t.data.slice(0, 7)
      const monthData = months.find((m) => m.monthKey === tMonth)
      if (monthData) {
        if (t.tipo === 'entrada') monthData.entrada += t.valor
        else monthData.saida += t.valor
      }
    })

    return months
  }, [transactions, timeRange])

  // Data for Categories (Pie Chart)
  const categoryData = useMemo(() => {
    const cats: Record<string, number> = {}
    transactions
      .filter(t => t.tipo === 'saida')
      .forEach(t => {
        const cat = t.categoria || 'Outro'
        cats[cat] = (cats[cat] || 0) + t.valor
      })
    
    return Object.entries(cats)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)
  }, [transactions])

  // Stats
  const totalRevenue = transactions.filter(t => t.tipo === 'entrada').reduce((acc, t) => acc + t.valor, 0)
  const ticketMedio = totalRevenue / (transactions.filter(t => t.tipo === 'entrada').length || 1)
  const totalExpenses = transactions.filter(t => t.tipo === 'saida').reduce((acc, t) => acc + t.valor, 0)

  // Pro Projection
  const nextMonthProjection = useMemo(() => {
    if (!isPro) return 0
    const last3Months = evolutionData.slice(-3)
    const avg = last3Months.reduce((acc, m) => acc + m.entrada, 0) / 3
    return avg * 1.05 // 5% growth projection
  }, [evolutionData, isPro])

  return (
    <div className="flex flex-col min-h-screen bg-brand-off-white max-w-[420px] mx-auto pb-24">
      {/* Header */}
      <header className="p-6 flex items-center gap-4">
        <Link to="/dashboard" className="text-gray-900">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="flex-1 text-center font-serif font-bold text-xl text-gray-900 pr-8">Análises</h1>
      </header>

      <div className="px-6 space-y-8">
        {!isPro && (
          <div className="bg-brand-green p-6 rounded-[32px] text-white space-y-4 shadow-lg shadow-green-100 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <p className="text-xs font-bold uppercase tracking-widest">Acesso Limitado</p>
            </div>
            <h3 className="text-xl font-serif font-bold">Desbloqueie o potencial do seu MEI</h3>
            <p className="text-sm text-white/80 leading-relaxed">
              Assine o plano Pro para ver projeções de faturamento, categorias detalhadas e exportar relatórios ilimitados.
            </p>
            <Link 
              to="/perfil"
              className="flex items-center justify-center gap-2 w-full py-3 bg-white text-brand-green rounded-2xl font-bold text-sm shadow-sm active:scale-95 transition-all"
            >
              Conhecer Plano Pro <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50">
            <div className="w-8 h-8 bg-green-50 rounded-xl flex items-center justify-center text-brand-green mb-3">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Faturamento</p>
            <p className="text-lg font-bold text-gray-900">R$ {totalRevenue.toLocaleString('pt-BR')}</p>
          </div>
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-50">
            <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 mb-3">
              <DollarSign className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ticket Médio</p>
            <p className="text-lg font-bold text-gray-900">R$ {ticketMedio.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
          </div>
        </div>

        {/* Evolution Chart */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Fluxo de Caixa</p>
            <div className="flex bg-gray-50 p-1 rounded-lg">
              <button 
                onClick={() => setTimeRange('6m')}
                className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${timeRange === '6m' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400'}`}
              >
                6M
              </button>
              <button 
                onClick={() => setTimeRange('1y')}
                className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${timeRange === '1y' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400'}`}
              >
                1A
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionData}>
                <defs>
                  <linearGradient id="colorEntrada" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2A9D54" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2A9D54" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSaida" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5C5C" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FF5C5C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="entrada" 
                  stroke="#2A9D54" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorEntrada)" 
                  name="Entrada"
                />
                <Area 
                  type="monotone" 
                  dataKey="saida" 
                  stroke="#FF5C5C" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fillOpacity={1} 
                  fill="url(#colorSaida)" 
                  name="Saída"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-6 pt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-brand-green rounded-full" />
              <p className="text-[10px] font-bold text-gray-500 uppercase">Entradas</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-brand-coral rounded-full" />
              <p className="text-[10px] font-bold text-gray-500 uppercase">Saídas</p>
            </div>
          </div>
        </div>

        {/* Pro Feature: Projection Card */}
        {isPro ? (
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-green" />
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Projeção Inteligente</p>
            </div>
            <h4 className="text-sm font-bold text-gray-900">Baseado no seu histórico, você pode faturar</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-serif font-bold text-brand-green">R$ {nextMonthProjection.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
              <span className="text-xs text-gray-400">no próximo mês</span>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed italic">
              *Estimativa baseada na média dos últimos 3 meses com crescimento de 5%.
            </p>
          </div>
        ) : (
          <div className="bg-gray-50/50 p-6 rounded-[32px] border border-dashed border-gray-200 flex flex-col items-center text-center gap-4 py-12">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-gray-300 shadow-sm border border-gray-100">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-gray-900">Projeção de Faturamento</p>
              <p className="text-xs text-gray-400">Exclusivo para assinantes Pro</p>
            </div>
          </div>
        )}

        {/* Expenses by Category */}
        <div className={`bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 space-y-6 relative ${!isPro ? 'overflow-hidden' : ''}`}>
          {!isPro && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center flex-col gap-4 p-6">
              <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-brand-green">
                <Lock className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-gray-900 text-center">Assine Pro para ver a distribuição detalhada de gastos por categoria</p>
            </div>
          )}
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gastos por Categoria</p>
          
          <div className="flex items-center">
            <div className="h-48 w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-3">
              {categoryData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-[11px] font-medium text-gray-600">{item.name}</span>
                  </div>
                  <span className="text-[11px] font-bold text-gray-900">
                    {Math.round((item.value / (totalExpenses || 1)) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Comparison Bar Chart */}
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 space-y-6">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Entradas vs Saídas</p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={evolutionData.slice(-4)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                />
                <YAxis hide />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px'}} />
                <Bar dataKey="entrada" fill="#2A9D54" radius={[4, 4, 0, 0]} barSize={20} name="Entrada" />
                <Bar dataKey="saida" fill="#FF5C5C" radius={[4, 4, 0, 0]} barSize={20} name="Saída" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Expenses List */}
        <div className="space-y-4">
          <h3 className="font-serif font-bold text-gray-900">Maiores gastos do período</h3>
          <div className="bg-white rounded-[32px] shadow-sm overflow-hidden divide-y divide-gray-50 border border-gray-50">
            {transactions
              .filter(t => t.tipo === 'saida')
              .sort((a, b) => b.valor - a.valor)
              .slice(0, 5)
              .map((t, idx) => (
                <div key={t._id} className="p-4 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-400">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900">{t.descricao || 'Sem descrição'}</p>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tight">{t.categoria}</p>
                  </div>
                  <p className="text-sm font-bold text-brand-coral">
                    R$ {t.valor.toLocaleString('pt-BR')}
                  </p>
                </div>
              ))}
          </div>
        </div>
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
        <button className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">💬</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">WhatsApp</span>
        </button>
        <Link to="/perfil" className="flex flex-col items-center gap-1 text-gray-400">
          <span className="text-xl">👤</span>
          <span className="text-[10px] font-bold uppercase tracking-wider">Perfil</span>
        </Link>
      </nav>
    </div>
  )
}
