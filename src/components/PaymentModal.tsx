import React, { useState, useEffect } from 'react'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { getStripe } from '../services/stripeService'
import stripeService from '../services/stripeService'
import { X, Check, CreditCard, Shield, Star, Crown } from 'lucide-react'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialPlan?: 'premium' | 'pro'
}

interface PaymentFormProps {
  plan: 'premium' | 'pro'
  onSuccess: () => void
  onError: (error: string) => void
}

function PaymentForm({ plan, onSuccess, onError }: PaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [paymentIntent, setPaymentIntent] = useState<any>(null)

  useEffect(() => {
    if (plan) {
      createPaymentIntent()
    }
  }, [plan])

  const createPaymentIntent = async () => {
    try {
      const plans = await stripeService.getPricingPlans()
      const planData = plans[plan]
      const intent = await stripeService.createPaymentIntent(planData.price, plan)
      setPaymentIntent(intent)
    } catch (error) {
      onError('Failed to initialize payment')
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    
    if (!stripe || !elements) {
      return
    }

    setLoading(true)

    try {
      const { error: submitError } = await elements.submit()
      if (submitError) {
        onError(submitError.message || 'Payment failed')
        return
      }

      const { error: confirmError } = await stripe.confirmPayment({
        elements,
        clientSecret: paymentIntent.client_secret,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
        },
      })

      if (confirmError) {
        onError(confirmError.message || 'Payment failed')
      } else {
        await stripeService.confirmPayment(paymentIntent.payment_intent_id)
        onSuccess()
      }
    } catch (error) {
      onError('Payment processing failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      
      <button
        type="submit"
        disabled={!stripe || !elements || loading}
        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Processing...
          </div>
        ) : (
          <div className="flex items-center">
            <CreditCard className="h-4 w-4 mr-2" />
            Pay {stripeService.formatPrice(paymentIntent?.amount || 0)}
          </div>
        )}
      </button>
    </form>
  )
}

export default function PaymentModal({ isOpen, onClose, onSuccess, initialPlan = 'premium' }: PaymentModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'premium' | 'pro'>(initialPlan)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pricingPlans, setPricingPlans] = useState<any>(null)
  const [stripePromise, setStripePromise] = useState<any>(null)

  useEffect(() => {
    if (isOpen) {
      loadPricingPlans()
      setStripePromise(getStripe())
    }
  }, [isOpen])

  const loadPricingPlans = async () => {
    try {
      const plans = await stripeService.getPricingPlans()
      setPricingPlans(plans)
    } catch (error) {
      setError('Failed to load pricing plans')
    }
  }

  const handlePaymentSuccess = () => {
    setLoading(false)
    onSuccess()
    onClose()
  }

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage)
    setLoading(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        <div className="inline-block transform overflow-hidden rounded-lg bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl sm:align-middle">
          <div className="absolute right-0 top-0 pr-4 pt-4">
            <button
              type="button"
              className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Upgrade Your Resume Builder</h2>
              <p className="text-gray-600">Unlock premium features and create professional resumes</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {!loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div 
                  className={`relative rounded-lg border-2 p-6 cursor-pointer transition-all ${
                    selectedPlan === 'premium' 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPlan('premium')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Star className="h-6 w-6 text-yellow-500 mr-2" />
                      <h3 className="text-lg font-semibold">Premium</h3>
                    </div>
                    {selectedPlan === 'premium' && (
                      <div className="bg-blue-500 text-white rounded-full p-1">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                  
                  <div className="mb-4">
                    <span className="text-3xl font-bold">
                      {pricingPlans ? stripeService.formatPrice(pricingPlans.premium.price) : '$9.99'}
                    </span>
                    <span className="text-gray-600">/month</span>
                  </div>

                  <ul className="space-y-2 text-sm text-gray-600">
                    {stripeService.getPlanFeatures('premium').map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div 
                  className={`relative rounded-lg border-2 p-6 cursor-pointer transition-all ${
                    selectedPlan === 'pro' 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPlan('pro')}
                >
                  <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1 rounded-bl-lg rounded-tr-lg">
                    MOST POPULAR
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Crown className="h-6 w-6 text-purple-500 mr-2" />
                      <h3 className="text-lg font-semibold">Professional</h3>
                    </div>
                    {selectedPlan === 'pro' && (
                      <div className="bg-blue-500 text-white rounded-full p-1">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                  
                  <div className="mb-4">
                    <span className="text-3xl font-bold">
                      {pricingPlans ? stripeService.formatPrice(pricingPlans.pro.price) : '$19.99'}
                    </span>
                    <span className="text-gray-600">/month</span>
                  </div>

                  <ul className="space-y-2 text-sm text-gray-600">
                    {stripeService.getPlanFeatures('pro').map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}

            {stripePromise && pricingPlans && (
              <Elements stripe={stripePromise} options={{ clientSecret: null }}>
                <PaymentForm 
                  plan={selectedPlan} 
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              </Elements>
            )}

            <div className="mt-6 text-center text-sm text-gray-500">
              <div className="flex items-center justify-center">
                <Shield className="h-4 w-4 mr-1" />
                <span>Secured by Stripe. Your payment information is encrypted and secure.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
