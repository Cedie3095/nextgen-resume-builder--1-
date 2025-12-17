import { supabase } from './supabaseClient'
import { User, Session } from '@supabase/supabase-js'

export interface AuthUser {
  id: string
  email: string
  name?: string
  avatar_url?: string
  subscription_status?: 'free' | 'premium' | 'pro'
  created_at: string
  updated_at: string
}

class AuthService {
  private static instance: AuthService
  private currentUser: AuthUser | null = null
  private session: Session | null = null

  private constructor() {
    // Initialize auth state
    this.initializeAuth()
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  private async initializeAuth() {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      this.session = session
      
      if (session?.user) {
        await this.fetchUserProfile(session.user.id)
      }

      // Listen for auth changes
      supabase.auth.onAuthStateChange(async (event, session) => {
        this.session = session
        if (session?.user) {
          await this.fetchUserProfile(session.user.id)
        } else {
          this.currentUser = null
        }
      })
    } catch (error) {
      console.error('Error initializing auth:', error)
    }
  }

  private async fetchUserProfile(userId: string): Promise<void> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user profile:', error)
        return
      }

      this.currentUser = data
    } catch (error) {
      console.error('Error fetching user profile:', error)
    }
  }

  async signUp(email: string, password: string, name?: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split('@')[0],
          }
        }
      })

      if (error) {
        return { success: false, error: error.message }
      }

      if (data.user && !data.session) {
        return { 
          success: true, 
          error: 'Please check your email to verify your account before signing in.' 
        }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred during sign up.' }
    }
  }

  async signIn(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { success: false, error: error.message }
      }

      if (data.user) {
        await this.fetchUserProfile(data.user.id)
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred during sign in.' }
    }
  }

  async signInWithGoogle(): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred during Google sign in.' }
    }
  }

  async signOut(): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        return { success: false, error: error.message }
      }

      this.currentUser = null
      this.session = null
      
      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred during sign out.' }
    }
  }

  async resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred while sending reset email.' }
    }
  }

  async updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred while updating password.' }
    }
  }

  async updateProfile(updates: Partial<AuthUser>): Promise<{ success: boolean; error?: string }> {
    if (!this.currentUser) {
      return { success: false, error: 'No authenticated user found.' }
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', this.currentUser.id)

      if (error) {
        return { success: false, error: error.message }
      }

      // Update local state
      this.currentUser = { ...this.currentUser, ...updates }
      
      return { success: true }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred while updating profile.' }
    }
  }

  async createProfile(userId: string, email: string, name?: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email,
          name: name || email.split('@')[0],
          subscription_status: 'free',
        })

      if (error) {
        console.error('Error creating profile:', error)
      }
    } catch (error) {
      console.error('Error creating profile:', error)
    }
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser
  }

  getSession(): Session | null {
    return this.session
  }

  isAuthenticated(): boolean {
    return !!this.currentUser && !!this.session
  }

  hasPremiumAccess(): boolean {
    return this.currentUser?.subscription_status === 'premium' || 
           this.currentUser?.subscription_status === 'pro'
  }

  subscribeToAuthChanges(callback: (user: AuthUser | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await this.fetchUserProfile(session.user.id)
        callback(this.currentUser)
      } else {
        this.currentUser = null
        callback(null)
      }
    })
  }
}

export const authService = AuthService.getInstance()
export default authService
