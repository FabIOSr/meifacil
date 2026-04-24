import { supabase } from './supabase'

export const getTransactions = async (userId: string, limit = 100) => {
  const { data, error } = await supabase
    .from('transacoes')
    .select('*')
    .eq('user_id', userId)
    .order('data', { ascending: false })
    .limit(limit)
  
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
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
  
  if (error) throw error
  return data[0]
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
