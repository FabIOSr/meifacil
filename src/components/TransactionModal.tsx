import { useState, useEffect } from 'react'
import { X, Calendar, FileText, Loader2, Trash2, Pencil, Sparkles, MessageSquare, Info, Monitor } from 'lucide-react'
import { useAuth } from './AuthGuard'
import { createTransaction, updateTransaction, deleteTransaction } from '../lib/queries'
import { useQueryClient } from '@tanstack/react-query'
import { getIconForCategory, isStandardCategory } from '../lib/iconMapper'

interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  initialType?: 'entrada' | 'saida'
  transaction?: any // If provided, we are in edit mode
}

export function TransactionModal({ isOpen, onClose, initialType = 'entrada', transaction }: TransactionModalProps) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const [viewMode, setViewMode] = useState(false)
  const [tipo, setTipo] = useState<'entrada' | 'saida'>(initialType)
  const [valor, setValor] = useState('')
  const [descricao, setDescricao] = useState('')
  const [categoria, setCategoria] = useState('')
  const [data, setData] = useState(new Date().toISOString().split('T')[0])
  const [origem, setOrigem] = useState<string>('dashboard')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isAutoSuggesting, setIsAutoSuggesting] = useState(false)

  // Logic to auto-suggest category based on description
  useEffect(() => {
    if (viewMode || !descricao || descricao.length < 3) return

    const timer = setTimeout(() => {
      const desc = descricao.toLowerCase()
      let suggestedCat = ''

      if (tipo === 'entrada') {
        if (desc.includes('vend') || desc.includes('produt') || desc.includes('kit')) suggestedCat = 'Venda'
        if (desc.includes('servi') || desc.includes('cort') || desc.includes('unha') || desc.includes('escov') || desc.includes('aula') || desc.includes('consert')) suggestedCat = 'Serviço'
        if (desc.includes('invest') || desc.includes('aplic') || desc.includes('rendiment')) suggestedCat = 'Investimento'
        if (desc.includes('salario') || desc.includes('salário') || desc.includes('pix')) suggestedCat = 'Venda' // Pix usually means sale for MEI
      } else {
        if (desc.includes('alug')) suggestedCat = 'Aluguel'
        if (desc.includes('estoq') || desc.includes('mercador') || desc.includes('compr') || desc.includes('materia') || desc.includes('insumo')) suggestedCat = 'Estoque'
        if (desc.includes('market') || desc.includes('anunc') || desc.includes('ads') || desc.includes('instagr') || desc.includes('facebook') || desc.includes('google')) suggestedCat = 'Marketing'
        if (desc.includes('ferram') || desc.includes('maquin') || desc.includes('equip') || desc.includes('manutenc')) suggestedCat = 'Ferramentas'
        if (desc.includes('impost') || desc.includes('das') || desc.includes('tribut') || desc.includes('taxa')) suggestedCat = 'Impostos'
        if (desc.includes('uber') || desc.includes('gasolin') || desc.includes('combust') || desc.includes('viagem') || desc.includes('passagem')) suggestedCat = 'Outro' // Will show icon though
        if (desc.includes('comida') || desc.includes('almoco') || desc.includes('jantar') || desc.includes('cafe') || desc.includes('lanche')) suggestedCat = 'Outro'
      }

      if (suggestedCat && suggestedCat !== categoria) {
        setIsAutoSuggesting(true)
        setCategoria(suggestedCat)
        setTimeout(() => setIsAutoSuggesting(false), 2000)
      }
    }, 800)

    return () => clearTimeout(timer)
  }, [descricao, tipo, viewMode])

  // Pre-fill if editing
  useEffect(() => {
    if (transaction) {
      setTipo(transaction.tipo)
      setValor((transaction.valor * 100).toString())
      setDescricao(transaction.descricao || '')
      setCategoria(transaction.categoria || '')
      setData(transaction.data)
      // Store exactly what's in the DB (lowercase)
      setOrigem((transaction.origem || 'dashboard').toLowerCase())
      setViewMode(true) // Start in view mode if it's an existing transaction
    } else {
      setTipo(initialType)
      setValor('')
      setDescricao('')
      setCategoria('')
      setData(new Date().toISOString().split('T')[0])
      setOrigem('dashboard')
      setViewMode(false) // Start in edit mode for new transactions
    }
  }, [transaction, initialType, isOpen])

  if (!isOpen) return null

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

  const formatCurrency = (val: string) => {
    const digits = val.replace(/\D/g, '')
    const numberValue = parseInt(digits) / 100
    if (isNaN(numberValue)) return ''
    return numberValue.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  const handleValorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '')
    setValor(value)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valor || parseFloat(valor) === 0) return
    
    setIsSubmitting(true)
    try {
      const payload = {
        valor: parseInt(valor) / 100,
        tipo,
        descricao: descricao || null,
        categoria: categoria || 'outro',
        data,
        origem,
        hora: transaction ? (transaction.hora || new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })) : new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      }

      if (transaction) {
        await updateTransaction(transaction.id, payload)
      } else {
        await createTransaction(user!.id, payload)
      }
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      onClose()
    } catch (error: any) {
      console.error('Full error:', error)
      alert('Erro ao salvar lançamento: ' + (error.message || 'Erro desconhecido'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!transaction) return
    if (!confirm('Tem certeza que deseja excluir este lançamento?')) return

    setIsDeleting(true)
    try {
      await deleteTransaction(transaction.id)
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      onClose()
    } catch (error) {
      alert('Erro ao excluir')
    } finally {
      setIsDeleting(false)
    }
  }

  const categoriasFixas = tipo === 'entrada' 
    ? ['Venda', 'Serviço', 'Investimento', 'Outro']
    : ['Aluguel', 'Estoque', 'Marketing', 'Ferramentas', 'Impostos', 'Outro']

  const isCustom = categoria && !isStandardCategory(categoria, tipo)

  const formatDateLong = (dateStr: string) => {
    if (!dateStr) return ''
    const [year, month, day] = dateStr.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day))
    return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex flex-col items-center justify-end animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="relative w-full max-w-[420px] bg-[#FDFCF6] rounded-t-[32px] p-6 pb-10 space-y-6 animate-in slide-in-from-bottom duration-300 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-2 opacity-50" />

        {viewMode && transaction ? (
          /* VIEW MODE */
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className={`relative w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold shadow-sm ${tipo === 'entrada' ? 'bg-green-50 text-brand-green' : 'bg-red-50 text-brand-coral'}`}>
                  {(() => {
                    const DynamicIcon = getIconForCategory(categoria, descricao)
                    return <DynamicIcon className="w-7 h-7" />
                  })()}
                  {origem.toLowerCase() === 'whatsapp' && (
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm border border-brand-green/10">
                      <Sparkles className="w-3.5 h-3.5 text-brand-green" />
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-serif font-bold text-gray-900">
                    {tipo === 'entrada' ? '+' : '-'} {formatCurrency(valor)}
                  </h2>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-gray-400 font-medium capitalize">{tipo}</p>
                    <span className="w-1 h-1 bg-gray-200 rounded-full" />
                    <div className="flex items-center gap-1">
                      {origem.toLowerCase() === 'whatsapp' ? (
                        <div className="flex items-center gap-1 bg-brand-green/10 px-2 py-0.5 rounded-md border border-brand-green/20">
                          <Sparkles className="w-2.5 h-2.5 text-brand-green" />
                          <span className="text-[9px] font-bold text-brand-green uppercase tracking-wider">Processado por IA</span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dashboard</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setViewMode(false)} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-100 rounded-full text-gray-400 shadow-sm active:scale-90 transition-all">
                  <Pencil className="w-5 h-5" />
                </button>
                <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-100 rounded-full text-brand-green shadow-sm active:scale-90 transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-[#F8F7F2] rounded-[24px] p-6 space-y-4 border border-gray-100/50">
              <div className="flex justify-between items-center py-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">DESCRIÇÃO</span>
                <span className="text-sm font-bold text-gray-700 text-right max-w-[60%] truncate">{descricao || 'Sem descrição'}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">CATEGORIA</span>
                <span className="text-sm font-bold text-gray-700">{categoria || 'outro'}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">DATA</span>
                <span className="text-sm font-bold text-gray-700">
                  {formatDateLong(data)}
                  {getDisplayTime(transaction) ? ` às ${getDisplayTime(transaction)}` : ''}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ORIGEM</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-700 capitalize">{origem}</span>
                  {origem.toLowerCase() === 'whatsapp' ? (
                    <MessageSquare className="w-3.5 h-3.5 text-brand-green" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5 text-gray-400" />
                  )}
                </div>
              </div>
              {origem.toLowerCase() === 'whatsapp' && (
                <div className="pt-2 border-t border-gray-100 flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-brand-green mt-0.5" />
                  <p className="text-[10px] text-gray-500 leading-tight">
                    Este lançamento foi processado automaticamente pela IA a partir de uma mensagem no WhatsApp.
                  </p>
                </div>
              )}
            </div>

            <button 
              onClick={handleDelete}
              disabled={isDeleting}
              className="w-full py-4 border border-red-100 bg-white rounded-2xl flex items-center justify-center gap-2 text-brand-coral text-sm font-bold active:bg-red-50 transition-colors shadow-sm"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Excluir lançamento
            </button>
          </div>
        ) : (
          /* EDIT/FORM MODE */
          <>
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-serif font-bold text-gray-900">
                {transaction ? 'Editar lançamento' : 'Novo lançamento'}
              </h3>
              <div className="flex items-center gap-2">
                {transaction && (
                  <button 
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="w-8 h-8 flex items-center justify-center bg-red-50 rounded-full text-brand-coral active:scale-95 transition-all"
                  >
                    {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                )}
                <button onClick={onClose} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tipo Toggle */}
            <div className="flex p-1 bg-gray-100 rounded-2xl">
              <button 
                onClick={() => setTipo('entrada')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${tipo === 'entrada' ? 'bg-white text-brand-green shadow-sm' : 'text-gray-400'}`}
              >
                Entrada
              </button>
              <button 
                onClick={() => setTipo('saida')}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${tipo === 'saida' ? 'bg-white text-brand-coral shadow-sm' : 'text-gray-400'}`}
              >
                Saída
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Valor Input */}
              <div className="text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Valor do lançamento</p>
                <div className="relative flex items-center justify-center">
                  <span className={`text-4xl font-serif font-bold mr-2 ${tipo === 'entrada' ? 'text-brand-green' : 'text-brand-coral'}`}>
                    {tipo === 'entrada' ? '+' : '-'}
                  </span>
                  <input 
                    type="tel"
                    value={formatCurrency(valor)}
                    onChange={handleValorChange}
                    placeholder="R$ 0,00"
                    className={`text-4xl font-serif font-bold bg-transparent outline-none max-w-[240px] text-center ${tipo === 'entrada' ? 'text-brand-green' : 'text-brand-coral'} placeholder:text-gray-200`}
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-4">
                {/* Descrição */}
                <div className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm border border-gray-50">
                  <FileText className="w-5 h-5 text-gray-300" />
                  <input 
                    type="text"
                    placeholder="O que você vendeu ou comprou?"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    className="flex-1 bg-transparent outline-none text-sm font-medium text-gray-700"
                  />
                </div>

                {/* Categoria Selection */}
                <div className="bg-white rounded-2xl p-4 space-y-3 shadow-sm border border-gray-50 relative overflow-hidden">
                  {isAutoSuggesting && (
                    <div className="absolute inset-0 bg-brand-green/5 flex items-center justify-center animate-in fade-in zoom-in duration-300 z-10 pointer-events-none">
                      <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full shadow-sm border border-brand-green/20">
                        <Sparkles className="w-3 h-3 text-brand-green animate-pulse" />
                        <span className="text-[10px] font-bold text-brand-green uppercase tracking-widest">Sugerido por IA</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const CurrentIcon = getIconForCategory(categoria, descricao)
                        return <CurrentIcon className="w-4 h-4 text-gray-300" />
                      })()}
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Categoria</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categoriasFixas.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoria(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${categoria.toLowerCase() === cat.toLowerCase() ? 'bg-brand-green border-brand-green text-white shadow-sm' : 'bg-gray-50 border-transparent text-gray-400 hover:border-gray-200'}`}
                      >
                        {cat}
                      </button>
                    ))}
                    {isCustom && (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-brand-green border border-brand-green text-white shadow-sm">
                        <span>{categoria}</span>
                        <Sparkles className="w-3 h-3 text-white/80" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Data */}
                <div className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm border border-gray-50">
                  <Calendar className="w-5 h-5 text-gray-300" />
                  <input 
                    type="date"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className="flex-1 bg-transparent outline-none text-sm font-medium text-gray-700"
                  />
                </div>

                {/* Origem (Visible only when editing) */}
                {transaction && (
                   <div className="bg-white rounded-2xl p-4 space-y-3 shadow-sm border border-gray-50">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Origem</p>
                      <div className="flex gap-2">
                        {(['WhatsApp', 'Dashboard'] as const).map(o => (
                          <button 
                            key={o}
                            type="button"
                            onClick={() => setOrigem(o.toLowerCase())}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${origem === o.toLowerCase() ? 'bg-brand-green text-white border-brand-green' : 'bg-white text-gray-400 border-gray-100'}`}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                   </div>
                )}
              </div>

              <div className="flex gap-3">
                {transaction && (
                  <button 
                    type="button"
                    onClick={() => setViewMode(true)}
                    className="flex-1 py-4 rounded-2xl font-bold text-gray-500 bg-gray-100"
                  >
                    Voltar
                  </button>
                )}
                <button 
                  type="submit"
                  disabled={!valor || isSubmitting}
                  className={`flex-[2] py-4 rounded-2xl font-bold text-white shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:grayscale ${tipo === 'entrada' ? 'bg-brand-green shadow-green-200' : 'bg-brand-coral shadow-coral-100'}`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Salvando...
                    </div>
                  ) : (
                    transaction ? 'Salvar alterações' : `Confirmar ${tipo}`
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
