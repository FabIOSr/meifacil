import { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface BillingChartProps {
  transactions: any[]
}

interface MonthData {
  name: string
  monthKey: string
  total: number
}

export function BillingChart({ transactions }: BillingChartProps) {
  const chartData = useMemo(() => {
    // Generate last 6 months
    const months: MonthData[] = []
    const today = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
      months.push({
        name: d.toLocaleString('pt-BR', { month: 'short' }),
        monthKey: d.toISOString().slice(0, 7), // YYYY-MM
        total: 0,
      })
    }

    // Fill with transaction data
    transactions.forEach((t) => {
      if (t.tipo === 'entrada') {
        const tMonth = t.data?.slice(0, 7)
        const monthData = months.find((m) => m.monthKey === tMonth)
        if (monthData) {
          monthData.total += Number(t.valor)
        }
      }
    })

    return months
  }, [transactions])

  return (
    <div className="w-full h-48 bg-white rounded-3xl p-4 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Evolução de faturamento</p>
      </div>
      
      <div className="w-full h-32">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2A9D54" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#2A9D54" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              dy={10}
            />
            <YAxis hide />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '12px' }}
              formatter={(value: any) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, 'Faturamento']}
            />
            <Area 
              type="monotone" 
              dataKey="total" 
              stroke="#2A9D54" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTotal)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
