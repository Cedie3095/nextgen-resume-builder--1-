import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { createError, asyncHandler } from '../middleware/errorHandler'
import { authRateLimiter, generateToken, generateRefreshToken, AuthenticatedRequest } from '../middleware/auth'
import { User } from '../models/User'

const router = Router()

// Validation schemas
const registerSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Valid email is required')
    }
    if (!data.password || data.password.length < 6) {
      errors.push('Password must be at least 6 characters')
    }
    return { success: errors.length === 0, errors, data }
  }
}

const loginSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Valid email is required')
    }
    if (!data.password) {
      errors.push('Password is required')
    }
    return { success: errors.length === 0, errors, data }
  }
}

const resetPasswordSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Valid email is required')
    }
    return { success: errors.length === 0, errors, data }
  }
}

// Register
router.post('/register', authRateLimiter, asyncHandler(async (req: Request, res: Response) => {
  const validation = registerSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { email, password, name } = validation.data

  // Check if user already exists
  const existingUser = await User.findByEmail(email)
  if (existingUser) {
    throw createError('User already exists', 409)
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12)

  // Create user
  const user = await User.create({
    email,
    password: hashedPassword,
    name: name || email.split('@')[0],
    subscription_status: 'free'
  })

  // Generate tokens
  const token = generateToken({ userId: user.id, email: user.email })
  const refreshToken = generateRefreshToken({ userId: user.id, email: user.email })

  res.status(201).json({
    message: 'User registered successfully',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      subscription_status: user.subscription_status
    },
    token,
    refreshToken
  })
}))

// Login
router.post('/login', authRateLimiter, asyncHandler(async (req: Request, res: Response) => {
  const validation = loginSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { email, password } = validation.data

  // Find user
  const user = await User.findByEmail(email)
  if (!user) {
    throw createError('Invalid credentials', 401)
  }

  // Check password
  const isValidPassword = await bcrypt.compare(password, user.password)
  if (!isValidPassword) {
    throw createError('Invalid credentials', 401)
  }

  // Generate tokens
  const token = generateToken({ userId: user.id, email: user.email })
  const refreshToken = generateRefreshToken({ userId: user.id, email: user.email })

  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      subscription_status: user.subscription_status
    },
    token,
    refreshToken
  })
}))

// Refresh token
router.post('/refresh', asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    throw createError('Refresh token required', 401)
  }

  // Verify refresh token
  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET!) as any
  
  // Find user
  const user = await User.findById(decoded.userId)
  if (!user) {
    throw createError('User not found', 404)
  }

  // Generate new tokens
  const token = generateToken({ userId: user.id, email: user.email })
  const newRefreshToken = generateRefreshToken({ userId: user.id, email: user.email })

  res.json({
    token,
    refreshToken: newRefreshToken
  })
}))

// Reset password request
router.post('/reset-password', authRateLimiter, asyncHandler(async (req: Request, res: Response) => {
  const validation = resetPasswordSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { email } = validation.data

  const user = await User.findByEmail(email)
  if (!user) {
    // Don't reveal if user exists or not
    return res.json({ message: 'If an account exists, a reset email has been sent' })
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex')
  const resetTokenExpiry = new Date(Date.now() + 3600000) // 1 hour

  await User.update(user.id, {
    reset_token: resetToken,
    reset_token_expiry: resetTokenExpiry
  })

  // Here you would send an email with the reset token
  // For now, just return success
  res.json({ message: 'If an account exists, a reset email has been sent' })
}))

// Reset password confirmation
router.post('/confirm-reset', asyncHandler(async (req: Request, res: Response) => {
  const { token, newPassword } = req.body

  if (!token || !newPassword) {
    throw createError('Token and new password required', 400)
  }

  // Find user with valid reset token
  const user = await User.findByResetToken(token)
  if (!user || !user.reset_token_expiry || user.reset_token_expiry < new Date()) {
    throw createError('Invalid or expired reset token', 400)
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12)

  // Update user
  await User.update(user.id, {
    password: hashedPassword,
    reset_token: null,
    reset_token_expiry: null
  })

  res.json({ message: 'Password reset successful' })
}))

// Get current user
router.get('/me', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const user = await User.findById(req.user.userId)
  if (!user) {
    throw createError('User not found', 404)
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      subscription_status: user.subscription_status,
      created_at: user.created_at
    }
  })
}))

export { authRoutes as router }
