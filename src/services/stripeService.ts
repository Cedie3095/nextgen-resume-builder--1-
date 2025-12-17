import { loadStripe } from '@stripe/stripe-js'
import { Stripe } from '@stripe/stripe-js'

let stripePromise: Promise<Stripe | null> | null = null

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  }
  return stripePromise
}

export interface PaymentIntent {
  client_secret: string
  payment_intent_id: string
}

export interface PaymentPlan {
  name: string
  price: number
  features: string[]
}

export interface PaymentResponse {
  client_secret: string
  payment_intent_id: string
}

class StripeService {
  private baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001'

  async createPaymentIntent(amount: number, planType: 'premium' | 'pro'): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/create-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`
        },
        body: JSON.stringify({
          amount,
          plan_type: planType
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create payment intent')
      }

      return response.json()
    } catch (error) {
      console.error('Error creating payment intent:', error)
      throw error
    }
  }

  async confirmPayment(paymentIntentId: string): Promise<{ subscription_status: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`
        },
        body: JSON.stringify({
          payment_intent_id: paymentIntentId
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to confirm payment')
      }

      return response.json()
    } catch (error) {
      console.error('Error confirming payment:', error)
      throw error
    }
  }

  async getPaymentHistory(): Promise<any[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/history`, {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch payment history')
      }

      const data = await response.json()
      return data.payments
    } catch (error) {
      console.error('Error fetching payment history:', error)
      throw error
    }
  }

  async getPricingPlans(): Promise<{ premium: PaymentPlan; pro: PaymentPlan }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/plans`)
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch pricing plans')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching pricing plans:', error)
      throw error
    }
  }

  async getSubscriptionStatus(): Promise<{ subscription_status: string; subscription_expires_at?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/subscription`, {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch subscription status')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching subscription status:', error)
      throw error
    }
  }

  async cancelSubscription(): Promise<{ subscription_status: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/payments/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to cancel subscription')
      }

      return response.json()
    } catch (error) {
      console.error('Error cancelling subscription:', error)
      throw error
    }
  }

  private getAuthToken(): string {
    // This would get the token from your auth context or localStorage
    return localStorage.getItem('auth_token') || ''
  }

  formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount / 100)
  }

  getPlanFeatures(planType: 'premium' | 'pro'): string[] {
    const features = {
      premium: [
        'Up to 50 resumes',
        'PDF export',
        'Advanced templates',
        'Priority support',
        'Resume analytics',
        'Custom colors & fonts'
      ],
      pro: [
        'Unlimited resumes',
        'PDF export',
        'All templates',
        'Priority support',
        'Resume analytics',
        'Custom branding',
        'Team collaboration',
        'Advanced AI features',
        'Custom domains',
        'API access'
      ]
    }
    
    return features[planType]
  }
}

export const stripeService = new StripeService()
export default stripeService
