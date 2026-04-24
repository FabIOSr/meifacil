import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { supabase } from '../lib/supabase'
import { User } from '@supabase/supabase-js'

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
    // Check active session
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      
      if (session?.user) {
        await fetchProfile(session.user.id)
      }
      setLoading(false)
    }

    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching profile:', error)
    } else {
      setProfile(data)
    }
  }

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id)
  }

  const logout = async () => {
    await supabase.auth.signOut()
    navigate({ to: '/', replace: true })
  }

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    navigate({ to: '/', replace: true })
    return null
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
