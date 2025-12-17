import { create } from 'zustand'

interface UIState {
  // Modal states
  isAuthModalOpen: boolean
  isPaymentModalOpen: boolean
  isSettingsModalOpen: boolean
  
  // Auth modal view
  authModalView: 'login' | 'signup' | 'forgot'
  
  // Loading states
  isAuthenticating: boolean
  isProcessingPayment: boolean
  isSavingResume: boolean
  
  // Toast notifications
  notifications: Notification[]
  
  // Theme
  theme: 'light' | 'dark'
  
  // Mobile menu
  isMobileMenuOpen: boolean
  
  // Actions
  setAuthModalOpen: (open: boolean) => void
  setPaymentModalOpen: (open: boolean) => void
  setSettingsModalOpen: (open: boolean) => void
  setAuthModalView: (view: 'login' | 'signup' | 'forgot') => void
  setAuthenticating: (loading: boolean) => void
  setProcessingPayment: (loading: boolean) => void
  setSavingResume: (loading: boolean) => void
  addNotification: (notification: Omit<Notification, 'id'>) => void
  removeNotification: (id: string) => void
  clearNotifications: () => void
  setTheme: (theme: 'light' | 'dark') => void
  setMobileMenuOpen: (open: boolean) => void
}

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  isAuthModalOpen: false,
  isPaymentModalOpen: false,
  isSettingsModalOpen: false,
  authModalView: 'login',
  isAuthenticating: false,
  isProcessingPayment: false,
  isSavingResume: false,
  notifications: [],
  theme: 'light',
  isMobileMenuOpen: false,

  // Modal actions
  setAuthModalOpen: (open) => set({ isAuthModalOpen: open }),
  setPaymentModalOpen: (open) => set({ isPaymentModalOpen: open }),
  setSettingsModalOpen: (open) => set({ isSettingsModalOpen: open }),
  setAuthModalView: (view) => set({ authModalView: view }),

  // Loading actions
  setAuthenticating: (loading) => set({ isAuthenticating: loading }),
  setProcessingPayment: (loading) => set({ isProcessingPayment: loading }),
  setSavingResume: (loading) => set({ isSavingResume: loading }),

  // Notification actions
  addNotification: (notification) => {
    const id = Date.now().toString()
    const newNotification = { ...notification, id }
    
    set((state) => ({
      notifications: [...state.notifications, newNotification]
    }))

    // Auto-remove notification after duration
    if (notification.duration !== 0) {
      const duration = notification.duration || 5000
      setTimeout(() => {
        get().removeNotification(id)
      }, duration)
    }
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id)
    }))
  },

  clearNotifications: () => set({ notifications: [] }),

  // Theme actions
  setTheme: (theme) => {
    set({ theme })
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    // Save to localStorage
    localStorage.setItem('theme', theme)
  },

  // Mobile menu actions
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open })
}))

// Initialize theme from localStorage
if (typeof window !== 'undefined') {
  const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
  if (savedTheme) {
    useUIStore.getState().setTheme(savedTheme)
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    useUIStore.getState().setTheme('dark')
  }
}
