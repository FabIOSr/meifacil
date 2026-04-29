import { supabase } from './supabase'

export const getTransactions = async (userId: string, limit = 100, startDate?: string, endDate?: string) => {
  let query = supabase
    .from('transacoes')
    .select('*')
    .eq('user_id', userId)
    .order('data', { ascending: false })
  
  if (startDate) {
    query = query.gte('data', startDate)
  }
  if (endDate) {
    query = query.lte('data', endDate)
  }
  
  const { data, error } = await query.limit(limit)
  
  if (error) throw error
  return data
}

export const createTransaction = async (userId: string, transaction: any) => {
  const { data, error } = await supabase
    .from('transacoes')
    .insert([{ ...transaction, user_id: userId }])
    .select()
  
  if (error) throw error
  return data[0]
}

export const updateProfile = async (userId: string, updates: any) => {
  console.log('Supabase: Atualizando perfil para', userId, updates)
  const profileFields = [
    'nome', 'cnpj', 'atividade', 'tipo_atividade', 'mei_desde',
    'faturamento_limite', 'dia_vencimento_das', 'plano', 
    'whatsapp', 'onboarding_completo', 'onboarding_step',
    'pro_desde', 'pro_ate', 'ultima_msg_proativa'
  ]
  
  const configFields = [
    'lembrete_das', 'lembrete_limite', 'percentual_alerta', 'resumo_semanal'
  ]

  const profileUpdates: any = {}
  const configUpdates: any = {}
  let hasProfileUpdate = false
  let hasConfigUpdate = false

  Object.keys(updates).forEach(key => {
    if (profileFields.includes(key)) {
      profileUpdates[key] = updates[key]
      hasProfileUpdate = true
    } else if (configFields.includes(key)) {
      configUpdates[key] = updates[key]
      hasConfigUpdate = true
    }
  })

  if (hasProfileUpdate) {
    const { error } = await supabase
      .from('profiles')
      .update(profileUpdates)
      .eq('id', userId)
    
    if (error) {
      console.error('Supabase Error (Profile Update):', error)
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({ id: userId, ...profileUpdates })
      if (upsertError) throw upsertError
    }
  }

  if (hasConfigUpdate) {
    const { error } = await supabase
      .from('configuracoes')
      .update(configUpdates)
      .eq('user_id', userId)
      
    if (error) {
      console.error('Supabase Error (Config Update):', error)
      const { error: upsertError } = await supabase
        .from('configuracoes')
        .upsert({ user_id: userId, ...configUpdates })
      if (upsertError) throw upsertError
    }
  }
  
  return true
}

export const updateTransaction = async (id: string, updates: any) => {
  const { data, error } = await supabase
    .from('transacoes')
    .update(updates)
    .eq('id', id)
    .select()
  
  if (error) throw error
  return data[0]
}

export const deleteTransaction = async (id: string) => {
  const { error } = await supabase
    .from('transacoes')
    .delete()
    .eq('id', id)
  
  if (error) throw error
}
