import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { createError } from './errorHandler'

interface JWTPayload {
  userId: string
  email: string
  iat: number
  exp: number
}

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

  if (!token) {
    return next(createError('Access token required', 401))
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return next(createError('Invalid or expired token', 403))
    }
    
    req.user = decoded as JWTPayload
    next()
  })
}

export const requirePremium = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(createError('Authentication required', 401))
  }

  // Here you would check if the user has premium access
  // For now, we'll assume all authenticated users have access
  // In a real implementation, you'd check the user's subscription status
  next()
}

export const generateToken = (payload: { userId: string; email: string }): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export const generateRefreshToken = (payload: { userId: string; email: string }): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' })
}
