import { Router, Response } from 'express'
import { createError, asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth'
import { User } from '../models/User'
import { Payment } from '../models/Payment'
import { stripe } from '../services/stripe'

const router = Router()

// All payment routes require authentication
router.use(authenticateToken)

// Validation schemas
const createPaymentIntentSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.amount || typeof data.amount !== 'number' || data.amount < 100) {
      errors.push('Valid amount (minimum 100 cents) is required')
    }
    if (!data.plan_type || !['premium', 'pro'].includes(data.plan_type)) {
      errors.push('Valid plan type (premium or pro) is required')
    }
    return { success: errors.length === 0, errors, data }
  }
}

const confirmPaymentSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.payment_intent_id) {
      errors.push('Payment intent ID is required')
    }
    return { success: errors.length === 0, errors, data }
  }
}

// Get pricing plans
router.get('/plans', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const plans = {
    premium: {
      name: 'Premium',
      price: 999, // $9.99 in cents
      features: [
        'Up to 50 resumes',
        'PDF export',
        'Advanced templates',
        'Priority support'
      ]
    },
    pro: {
      name: 'Professional',
      price: 1999, // $19.99 in cents
      features: [
        'Unlimited resumes',
        'PDF export',
        'All templates',
        'Priority support',
        'Resume analytics',
        'Custom branding'
      ]
    }
  }

  res.json({ plans })
}))

// Create payment intent
router.post('/create-intent', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const validation = createPaymentIntentSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { amount, currency = 'usd', plan_type } = validation.data

  // Create Stripe payment intent
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency,
    metadata: {
      user_id: req.user.userId,
      plan_type,
      email: req.user.email
    },
    automatic_payment_methods: {
      enabled: true
    }
  })

  // Create payment record in database
  await Payment.create({
    user_id: req.user.userId,
    stripe_payment_intent_id: paymentIntent.id,
    amount,
    currency,
    plan_type,
    status: 'pending'
  })

  res.json({
    client_secret: paymentIntent.client_secret,
    payment_intent_id: paymentIntent.id
  })
}))

// Confirm payment
router.post('/confirm', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const validation = confirmPaymentSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { payment_intent_id } = validation.data

  // Retrieve payment intent from Stripe
  const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent_id)

  if (paymentIntent.status !== 'succeeded') {
    throw createError('Payment not successful', 400)
  }

  // Update payment record
  const payment = await Payment.findByStripeId(payment_intent_id)
  if (!payment) {
    throw createError('Payment record not found', 404)
  }

  await Payment.update(payment.id, {
    status: 'completed',
    stripe_receipt_url: paymentIntent.charges.data[0]?.receipt_url
  })

  // Update user subscription
  const plan_type = paymentIntent.metadata.plan_type as 'premium' | 'pro'
  await User.update(req.user.userId, {
    subscription_status: plan_type,
    subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
  })

  res.json({
    message: 'Payment successful',
    subscription_status: plan_type
  })
}))

// Get payment history
router.get('/history', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const payments = await Payment.findByUserId(req.user.userId)

  res.json({
    payments: payments.map(payment => ({
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      plan_type: payment.plan_type,
      status: payment.status,
      created_at: payment.created_at,
      stripe_receipt_url: payment.stripe_receipt_url
    }))
  })
}))

// Cancel subscription
router.post('/cancel', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  // Update user subscription to free
  await User.update(req.user.userId, {
    subscription_status: 'free',
    subscription_expires_at: null
  })

  res.json({
    message: 'Subscription cancelled successfully',
    subscription_status: 'free'
  })
}))

// Get current subscription status
router.get('/subscription', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const user = await User.findById(req.user.userId)
  if (!user) {
    throw createError('User not found', 404)
  }

  res.json({
    subscription_status: user.subscription_status,
    subscription_expires_at: user.subscription_expires_at
  })
}))

// Webhook handler for Stripe events
router.post('/webhook', asyncHandler(async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature']
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !webhookSecret) {
    throw createError('Webhook signature missing', 400)
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret)
  } catch (err) {
    throw createError('Webhook signature verification failed', 400)
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object as Stripe.PaymentIntent
      // Payment already handled in confirm endpoint
      break

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object as Stripe.PaymentIntent
      // Update payment record to failed
      const payment = await Payment.findByStripeId(failedPayment.id)
      if (payment) {
        await Payment.update(payment.id, { status: 'failed' })
      }
      break

    case 'invoice.payment_succeeded':
      // Handle recurring payments
      break

    case 'customer.subscription.deleted':
      // Handle subscription cancellation
      break

    default:
      console.log(`Unhandled event type: ${event.type}`)
  }

  res.json({ received: true })
}))

export { paymentRoutes as router }
