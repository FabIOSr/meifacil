import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'

/**
 * AuthGuard using Supabase (Switching from Convex as requested)
 */

interface AuthContextType {
  user: User | null
  profile: any
  loading: boolean
  refreshProfile: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    let authSubscription: any = null

    // Check active session
    const checkUser = async () => {
      if (!mounted) return
      console.log('AuthGuard: Checking session...')
      try {
        // Increased delay slightly to allow cleaner lock handoff in dev
        await new Promise(resolve => setTimeout(resolve, 150))
        if (!mounted) return
        
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (!mounted) return

        if (error) {
          console.error('AuthGuard: getSession error:', error)
          setLoading(false)
          return
        }
        
        if (session?.user) {
          setUser(session.user)
          await fetchProfile(session.user.id)
        } else {
          setLoading(false)
        }
      } catch (e) {
        console.error('AuthGuard: unexpected error during checkUser', e)
        if (mounted) setLoading(false)
      }
    }

    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return
      
      console.log('AuthGuard: Auth state changed:', event, session?.user?.email)
      
      if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        setLoading(false)
        return
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          setUser(session.user)
          await fetchProfile(session.user.id)
        }
      }
    })

    authSubscription = subscription

    return () => {
      mounted = false
      if (authSubscription) authSubscription.unsubscribe()
    }
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      // Fetch profile using maybeSingle to avoid 406 errors when not found
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      
      // Fetch settings
      const { data: configData } = await supabase
        .from('configuracoes')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (!profileData) {
        // Extract phone from synthetic email if present
        let whatsapp = null
        if (user?.email?.endsWith('@whatsapp.meifacil.internal')) {
          whatsapp = user?.email?.split('@')[0]
        }

        // Create empty profile if not found
        const { data: newProfile, error: createProfileError } = await supabase
          .from('profiles')
          .upsert({ id: userId, onboarding_completo: false, whatsapp })
          .select()
          .single()
        
        if (createProfileError) {
          console.error('Error creating profile:', createProfileError)
        }
        
        let finalConfig = configData
        if (!configData) {
          const { data: newConfig, error: createConfigError } = await supabase
            .from('configuracoes')
            .upsert({ user_id: userId, lembrete_das: true, lembrete_limite: true, resumo_semanal: true })
            .select()
            .single()
            
          if (createConfigError) {
            console.error('Error creating config:', createConfigError)
          } else {
            finalConfig = newConfig
          }
        }

        setProfile({ ...newProfile, ...finalConfig })
      } else {
        let finalConfig = configData
        if (!configData) {
          const { data: newConfig, error: createConfigError } = await supabase
            .from('configuracoes')
            .upsert({ user_id: userId, lembrete_das: true, lembrete_limite: true, resumo_semanal: true })
            .select()
            .single()
          
          if (!createConfigError) {
            finalConfig = newConfig
          }
        }
        setProfile({ ...profileData, ...finalConfig })
      }
    } catch (err) {
      console.error('Unexpected error in fetchProfile:', err)
    } finally {
      setLoading(false)
    }
  }

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id)
  }

  const logout = async () => {
    await supabase.auth.signOut()
    navigate({ to: '/', replace: true })
  }

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: '/', replace: true })
    }
  }, [loading, user, navigate])

  if (loading || !user) {
    return <LoadingScreen />
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile, logout }}>
      <AuthenticatedGuard profile={profile}>{children}</AuthenticatedGuard>
    </AuthContext.Provider>
  )
}

function AuthenticatedGuard({ children, profile }: { children: ReactNode, profile: any }) {
  const navigate = useNavigate()
  const location = useLocation()
  
  useEffect(() => {
    if (profile && !profile.onboarding_completo && location.pathname !== '/onboarding') {
      navigate({ 
        to: '/onboarding', 
        replace: true,
        state: {
          step: profile.onboarding_step || 0,
          nome: profile.nome || null,
          atividade: profile.atividade || null
        } as any
      })
    }
  }, [profile, navigate, location.pathname])

  return <>{children}</>
}

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F9F5ED] font-dm-sans text-center">
      <div className="w-16 h-16 bg-[#2A9D54] rounded-xl flex items-center justify-center text-white text-3xl font-serif font-bold mb-4 shadow-lg">
        M
      </div>
      <div className="w-8 h-8 border-2 border-[#2A9D54] border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-gray-400 text-sm">Carregando...</p>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      ` }} />
    </div>
  )
}
