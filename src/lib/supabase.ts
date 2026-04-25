import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.')
}

/**
 * Custom storage handler to manage persistence in sandboxed environments.
 * It tries:
 * 1. localStorage (Persistent across sessions/refreshes)
 * 2. sessionStorage (Persistent across refreshes in same tab)
 * 3. memory (Not persistent across refreshes)
 */
const getCustomStorage = () => {
  if (typeof window === 'undefined') return undefined;

  // 1. Try localStorage
  try {
    const storage = window.localStorage;
    const testKey = '__ls_test__';
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    console.log('Supabase: Using localStorage for persistence');
    return storage;
  } catch (e) {
    console.warn('Supabase: localStorage blocked, trying sessionStorage');
  }

  // 2. Try sessionStorage (Survives refreshes in the same tab)
  try {
    const storage = window.sessionStorage;
    const testKey = '__ss_test__';
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    console.log('Supabase: Using sessionStorage for refresh persistence');
    return storage;
  } catch (e) {
    console.warn('Supabase: sessionStorage blocked, using memory fallback');
  }

  // 3. Memory fallback (Will lose session on refresh)
  const memoryMap = new Map<string, string>();
  return {
    getItem: (key: string) => memoryMap.get(key) || null,
    setItem: (key: string, value: string) => memoryMap.set(key, value),
    removeItem: (key: string) => memoryMap.delete(key),
  };
};

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      persistSession: true,
      storage: getCustomStorage() as any,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
)
