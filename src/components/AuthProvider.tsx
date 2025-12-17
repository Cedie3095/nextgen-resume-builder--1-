import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { AuthUser } from '../services/authService'
import authService from '../services/authService'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  isAuthenticated: boolean
  hasPremiumAccess: boolean
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signUp: (email: string, password: string, name?: string) => Promise<{ success: boolean; error?: string }>
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<{ success: boolean; error?: string }>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  updateProfile: (updates: Partial<AuthUser>) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initialize auth state
    const initializeAuth = async () => {
      try {
        const currentUser = authService.getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        console.error('Error initializing auth:', error)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()

    // Subscribe to auth changes
    const { data: { subscription } } = authService.subscribeToAuthChanges((user) => {
      setUser(user)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    const result = await authService.signIn(email, password)
    if (result.success) {
      const currentUser = authService.getCurrentUser()
      setUser(currentUser)
    }
    return result
  }

  const signUp = async (email: string, password: string, name?: string) => {
    return authService.signUp(email, password, name)
  }

  const signInWithGoogle = async () => {
    const result = await authService.signInWithGoogle()
    if (result.success) {
      const currentUser = authService.getCurrentUser()
      setUser(currentUser)
    }
    return result
  }

  const signOut = async () => {
    const result = await authService.signOut()
    if (result.success) {
      setUser(null)
    }
    return result
  }

  const resetPassword = async (email: string) => {
    return authService.resetPassword(email)
  }

  const updateProfile = async (updates: Partial<AuthUser>) => {
    const result = await authService.updateProfile(updates)
    if (result.success) {
      const currentUser = authService.getCurrentUser()
      setUser(currentUser)
    }
    return result
  }

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: authService.isAuthenticated(),
    hasPremiumAccess: authService.hasPremiumAccess(),
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthProvider
