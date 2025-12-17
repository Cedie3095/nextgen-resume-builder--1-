import React, { useState } from 'react'
import { X } from 'lucide-react'
import Login from './Login'
import SignUp from './SignUp'
import ForgotPassword from './ForgotPassword'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  initialView?: 'login' | 'signup' | 'forgot'
}

type AuthView = 'login' | 'signup' | 'forgot'

export default function AuthModal({ isOpen, onClose, initialView = 'login' }: AuthModalProps) {
  const [currentView, setCurrentView] = useState<AuthView>(initialView)

  if (!isOpen) return null

  const handleClose = () => {
    setCurrentView('login')
    onClose()
  }

  const handleSwitchToSignUp = () => setCurrentView('signup')
  const handleSwitchToLogin = () => setCurrentView('login')
  const handleSwitchToForgot = () => setCurrentView('forgot')

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        />

        {/* Center modal */}
        <div className="inline-block transform overflow-hidden rounded-lg bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:align-middle">
          {/* Modal header */}
          <div className="absolute right-0 top-0 pr-4 pt-4">
            <button
              type="button"
              className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              onClick={handleClose}
            >
              <span className="sr-only">Close</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Modal content */}
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            {currentView === 'login' && (
              <Login
                onClose={handleClose}
                onSwitchToSignUp={handleSwitchToSignUp}
                onForgotPassword={handleSwitchToForgot}
              />
            )}
            
            {currentView === 'signup' && (
              <SignUp
                onClose={handleClose}
                onSwitchToLogin={handleSwitchToLogin}
              />
            )}
            
            {currentView === 'forgot' && (
              <ForgotPassword
                onClose={handleClose}
                onSwitchToLogin={handleSwitchToLogin}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
