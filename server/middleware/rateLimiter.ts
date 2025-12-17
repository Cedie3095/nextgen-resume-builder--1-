import { Request, Response, NextFunction } from 'express'

interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

const store: RateLimitStore = {}
const WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const MAX_REQUESTS = 100 // requests per window

export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const key = req.ip || 'unknown'
  const now = Date.now()

  // Clean up expired entries
  for (const ip in store) {
    if (store[ip].resetTime < now) {
      delete store[ip]
    }
  }

  // Check if IP has existing entry
  if (!store[key]) {
    store[key] = {
      count: 1,
      resetTime: now + WINDOW_MS
    }
    return next()
  }

  // Check if window has expired
  if (store[key].resetTime < now) {
    store[key] = {
      count: 1,
      resetTime: now + WINDOW_MS
    }
    return next()
  }

  // Check if limit exceeded
  if (store[key].count >= MAX_REQUESTS) {
    const resetIn = Math.ceil((store[key].resetTime - now) / 1000)
    res.set({
      'Retry-After': resetIn.toString(),
      'X-RateLimit-Limit': MAX_REQUESTS.toString(),
      'X-RateLimit-Remaining': '0',
      'X-RateLimit-Reset': store[key].resetTime.toString()
    })
    
    return res.status(429).json({
      error: 'Too many requests',
      message: `Rate limit exceeded. Try again in ${resetIn} seconds.`
    })
  }

  // Increment count
  store[key].count++

  // Set rate limit headers
  res.set({
    'X-RateLimit-Limit': MAX_REQUESTS.toString(),
    'X-RateLimit-Remaining': (MAX_REQUESTS - store[key].count).toString(),
    'X-RateLimit-Reset': store[key].resetTime.toString()
  })

  next()
}

// Stricter rate limiter for auth endpoints
export const authRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const key = req.ip || 'unknown'
  const now = Date.now()

  // Auth-specific limits
  const AUTH_WINDOW_MS = 15 * 60 * 1000 // 15 minutes
  const AUTH_MAX_REQUESTS = 5 // 5 auth attempts per 15 minutes

  const authStore: RateLimitStore = {}

  // Clean up expired entries
  for (const ip in authStore) {
    if (authStore[ip].resetTime < now) {
      delete authStore[ip]
    }
  }

  // Check if IP has existing entry
  if (!authStore[key]) {
    authStore[key] = {
      count: 1,
      resetTime: now + AUTH_WINDOW_MS
    }
    return next()
  }

  // Check if window has expired
  if (authStore[key].resetTime < now) {
    authStore[key] = {
      count: 1,
      resetTime: now + AUTH_WINDOW_MS
    }
    return next()
  }

  // Check if limit exceeded
  if (authStore[key].count >= AUTH_MAX_REQUESTS) {
    const resetIn = Math.ceil((authStore[key].resetTime - now) / 1000)
    res.set({
      'Retry-After': resetIn.toString()
    })
    
    return res.status(429).json({
      error: 'Too many authentication attempts',
      message: `Too many authentication attempts. Try again in ${resetIn} seconds.`
    })
  }

  // Increment count
  authStore[key].count++

  next()
}
