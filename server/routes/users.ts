import { Router, Response } from 'express'
import bcrypt from 'bcryptjs'
import { createError, asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth'
import { User } from '../models/User'

const router = Router()

// All user routes require authentication
router.use(authenticateToken)

// Validation schemas
const updateProfileSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (data.name && typeof data.name !== 'string') {
      errors.push('Name must be a string')
    }
    if (data.avatar_url && typeof data.avatar_url !== 'string') {
      errors.push('Avatar URL must be a string')
    }
    return { success: errors.length === 0, errors, data }
  }
}

const updatePasswordSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.currentPassword) {
      errors.push('Current password is required')
    }
    if (!data.newPassword || data.newPassword.length < 6) {
      errors.push('New password must be at least 6 characters')
    }
    return { success: errors.length === 0, errors, data }
  }
}

// Get user profile
router.get('/profile', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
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
      avatar_url: user.avatar_url,
      subscription_status: user.subscription_status,
      created_at: user.created_at,
      updated_at: user.updated_at
    }
  })
}))

// Update user profile
router.put('/profile', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const validation = updateProfileSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const updates = validation.data

  const user = await User.update(req.user.userId, updates)
  if (!user) {
    throw createError('User not found', 404)
  }

  res.json({
    message: 'Profile updated successfully',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar_url: user.avatar_url,
      subscription_status: user.subscription_status,
      updated_at: user.updated_at
    }
  })
}))

// Update password
router.put('/password', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const validation = updatePasswordSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { currentPassword, newPassword } = validation.data

  // Get user with password
  const user = await User.findByIdWithPassword(req.user.userId)
  if (!user) {
    throw createError('User not found', 404)
  }

  // Verify current password
  const isValidPassword = await bcrypt.compare(currentPassword, user.password)
  if (!isValidPassword) {
    throw createError('Current password is incorrect', 400)
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12)

  // Update password
  await User.updatePassword(req.user.userId, hashedPassword)

  res.json({ message: 'Password updated successfully' })
}))

// Delete account
router.delete('/account', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  await User.delete(req.user.userId)

  res.json({ message: 'Account deleted successfully' })
}))

// Get user statistics
router.get('/stats', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const stats = await User.getStats(req.user.userId)

  res.json({
    stats: {
      resumes_created: stats.resumes_created,
      resumes_downloaded: stats.resumes_downloaded,
      last_active: stats.last_active,
      subscription_status: stats.subscription_status
    }
  })
}))

export { userRoutes as router }
