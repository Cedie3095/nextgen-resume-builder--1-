interface ErrorContext {
  component?: string
  action?: string
  userId?: string
  additionalInfo?: Record<string, any>
}

class ErrorHandler {
  private static instance: ErrorHandler
  private errorQueue: Array<{ error: Error; context: ErrorContext; timestamp: Date }> = []
  private isOnline = navigator.onLine

  private constructor() {
    // Set up global error handlers
    this.setupGlobalErrorHandlers()
    
    // Set up online/offline listeners
    window.addEventListener('online', () => {
      this.isOnline = true
      this.flushErrorQueue()
    })
    
    window.addEventListener('offline', () => {
      this.isOnline = false
    })
  }

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler()
    }
    return ErrorHandler.instance
  }

  private setupGlobalErrorHandlers() {
    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.handleError(
        new Error(event.reason?.message || 'Unhandled promise rejection'),
        {
          component: 'Global',
          action: 'unhandledrejection',
          additionalInfo: { reason: event.reason },
        }
      )
    })

    // Handle uncaught errors
    window.addEventListener('error', (event) => {
      this.handleError(
        event.error || new Error(event.message),
        {
          component: 'Global',
          action: 'uncaughterror',
          additionalInfo: {
            filename: event.filename,
            lineno: event.lineno,
            colno: event.colno,
          },
        }
      )
    })
  }

  handleError(error: Error, context: ErrorContext = {}) {
    // Add timestamp and enhanced context
    const enhancedError = {
      error: {
        ...error,
        message: error.message,
        stack: error.stack,
        name: error.name,
      },
      context: {
        ...context,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: context.userId || this.getCurrentUserId(),
      },
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error handled:', enhancedError)
    }

    // Send to logging service if online
    if (this.isOnline) {
      this.sendToLoggingService(enhancedError)
    } else {
      // Queue for later if offline
      this.errorQueue.push({
        error: enhancedError.error as Error,
        context: enhancedError.context,
        timestamp: new Date(),
      })
    }

    // Show user-friendly error message
    this.showUserErrorNotification(error, context)
  }

  private getCurrentUserId(): string {
    // Get user ID from localStorage or other auth mechanism
    return localStorage.getItem('userId') || 'anonymous'
  }

  private async sendToLoggingService(errorData: any) {
    try {
      // In production, send to your logging service
      // Example: await fetch('/api/errors', { method: 'POST', body: JSON.stringify(errorData) })
      
      // For now, just log to console
      console.log('Error sent to logging service:', errorData)
    } catch (err) {
      console.error('Failed to send error to logging service:', err)
      // Queue for retry
      this.errorQueue.push({
        error: errorData.error as Error,
        context: errorData.context,
        timestamp: new Date(),
      })
    }
  }

  private async flushErrorQueue() {
    if (this.errorQueue.length === 0) return

    const queuedErrors = [...this.errorQueue]
    this.errorQueue = []

    for (const queuedError of queuedErrors) {
      await this.sendToLoggingService({
        error: queuedError.error,
        context: queuedError.context,
      })
    }
  }

  private showUserErrorNotification(error: Error, context: ErrorContext) {
    // Don't show notifications for certain errors that are handled by UI
    const silentErrors = ['Network request failed', 'AbortError']
    
    if (silentErrors.some(silent => error.message.includes(silent))) {
      return
    }

    // Create a user-friendly error message
    const userMessage = this.getUserFriendlyMessage(error, context)
    
    // You could integrate with a toast notification library here
    // For now, just console log
    console.warn('User error notification:', userMessage)
  }

  private getUserFriendlyMessage(error: Error, context: ErrorContext): string {
    // Map common errors to user-friendly messages
    const errorMappings: Record<string, string> = {
      'Network request failed': 'Connection issue. Please check your internet connection.',
      'Failed to fetch': 'Unable to connect to our servers. Please try again.',
      'Authentication failed': 'Please log in to continue.',
      'Permission denied': 'You don\'t have permission to perform this action.',
      'Not found': 'The requested resource was not found.',
      'Timeout': 'Request timed out. Please try again.',
    }

    for (const [key, message] of Object.entries(errorMappings)) {
      if (error.message.includes(key)) {
        return message
      }
    }

    // Default message
    return 'Something went wrong. Please try again or contact support if the problem persists.'
  }

  // Method to manually log errors
  log(error: Error | string, context: ErrorContext = {}) {
    const errorObj = typeof error === 'string' ? new Error(error) : error
    this.handleError(errorObj, context)
  }

  // Method to log API errors
  logApiError(error: any, endpoint: string, method: string) {
    this.handleError(
      new Error(error.message || 'API request failed'),
      {
        component: 'API',
        action: method,
        additionalInfo: {
          endpoint,
          status: error.status,
          response: error.response,
        },
      }
    )
  }

  // Method to log user action errors
  logUserActionError(error: Error, action: string, additionalInfo?: Record<string, any>) {
    this.handleError(error, {
      component: 'UserAction',
      action,
      additionalInfo,
    })
  }
}

export const errorHandler = ErrorHandler.getInstance()
export default errorHandler
