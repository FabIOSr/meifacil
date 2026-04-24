import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { useConvexAuth } from 'convex/react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from '../../convex/_generated/api'
import { useAuthActions } from "@convex-dev/auth/react";

/**
 * AuthGuard using Convex (Primary backend for this environment)
 */

interface AuthContextType {
  user: any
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
  const navigate = useNavigate()
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth()
  
  if (authLoading) {
    return <LoadingScreen />
  }

  if (!isAuthenticated) {
    navigate({ to: '/', replace: true })
    return null
  }

  return <AuthenticatedGuard>{children}</AuthenticatedGuard>
}

function AuthenticatedGuard({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: profileData } = useSuspenseQuery(convexQuery(api.users.current, {}))
  const profile = profileData as any
  const { signOut } = useAuthActions();
  
  useEffect(() => {
    const checkOnboarding = async () => {
      if (profile && !profile.onboardingCompleted && location.pathname !== '/onboarding') {
        navigate({ 
          to: '/onboarding', 
          replace: true,
          state: {
            step: profile.onboarding_step || 0,
            nome: profile.name || null,
            atividade: profile.activity || null
          } as any
        })
      }
    }
    checkOnboarding()
  }, [profile, navigate, location.pathname])

  const refreshProfile = async () => {
    // Convex queries are real-time
  }

  const logout = async () => {
    await signOut()
    navigate({ to: '/', replace: true })
  }

  return (
    <AuthContext.Provider value={{ user: profile, profile, loading: false, refreshProfile, logout }}>
      {children}
    </AuthContext.Provider>
  )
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
