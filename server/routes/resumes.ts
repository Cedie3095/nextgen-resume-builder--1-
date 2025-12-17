import { Router, Response } from 'express'
import { createError, asyncHandler } from '../middleware/errorHandler'
import { authenticateToken, requirePremium, AuthenticatedRequest } from '../middleware/auth'
import { Resume } from '../models/Resume'
import { User } from '../models/User'

const router = Router()

// All resume routes require authentication
router.use(authenticateToken)

// Validation schemas
const createResumeSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (!data.title || typeof data.title !== 'string') {
      errors.push('Title is required')
    }
    if (!data.data) {
      errors.push('Resume data is required')
    }
    return { success: errors.length === 0, errors, data }
  }
}

const updateResumeSchema = {
  validate: (data: any) => {
    const errors: string[] = []
    if (data.title && typeof data.title !== 'string') {
      errors.push('Title must be a string')
    }
    return { success: errors.length === 0, errors, data }
  }
}

// Get all resumes for user
router.get('/', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const resumes = await Resume.findByUserId(req.user.userId)

  res.json({
    resumes: resumes.map(resume => ({
      id: resume.id,
      title: resume.title,
      template_id: resume.template_id,
      created_at: resume.created_at,
      updated_at: resume.updated_at,
      is_public: resume.is_public
    }))
  })
}))

// Get specific resume
router.get('/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const resume = await Resume.findById(req.params.id)
  if (!resume) {
    throw createError('Resume not found', 404)
  }

  // Check if user owns the resume or it's public
  if (resume.user_id !== req.user.userId && !resume.is_public) {
    throw createError('Access denied', 403)
  }

  res.json({
    resume: {
      id: resume.id,
      title: resume.title,
      data: resume.data,
      template_id: resume.template_id,
      created_at: resume.created_at,
      updated_at: resume.updated_at,
      is_public: resume.is_public
    }
  })
}))

// Create new resume
router.post('/', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const validation = createResumeSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const { title, data, template_id } = validation.data

  // Check user's resume limit based on subscription
  const userResumes = await Resume.countByUserId(req.user.userId)
  const user = await User.findById(req.user.userId)
  
  const maxResumes = user?.subscription_status === 'premium' ? 50 : 3
  if (userResumes >= maxResumes) {
    throw createError(`Resume limit reached. Maximum ${maxResumes} resumes allowed.`, 403)
  }

  const resume = await Resume.create({
    user_id: req.user.userId,
    title,
    data,
    template_id: template_id || 'modern'
  })

  res.status(201).json({
    message: 'Resume created successfully',
    resume: {
      id: resume.id,
      title: resume.title,
      template_id: resume.template_id,
      created_at: resume.created_at,
      updated_at: resume.updated_at
    }
  })
}))

// Update resume
router.put('/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const validation = updateResumeSchema.validate(req.body)
  if (!validation.success) {
    throw createError(validation.errors.join(', '), 400)
  }
  const updates = validation.data

  const resume = await Resume.findById(req.params.id)
  if (!resume) {
    throw createError('Resume not found', 404)
  }

  // Check if user owns the resume
  if (resume.user_id !== req.user.userId) {
    throw createError('Access denied', 403)
  }

  const updatedResume = await Resume.update(req.params.id, updates)

  res.json({
    message: 'Resume updated successfully',
    resume: {
      id: updatedResume.id,
      title: updatedResume.title,
      template_id: updatedResume.template_id,
      updated_at: updatedResume.updated_at
    }
  })
}))

// Delete resume
router.delete('/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const resume = await Resume.findById(req.params.id)
  if (!resume) {
    throw createError('Resume not found', 404)
  }

  // Check if user owns the resume
  if (resume.user_id !== req.user.userId) {
    throw createError('Access denied', 403)
  }

  await Resume.delete(req.params.id)

  res.json({ message: 'Resume deleted successfully' })
}))

// Duplicate resume
router.post('/:id/duplicate', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const originalResume = await Resume.findById(req.params.id)
  if (!originalResume) {
    throw createError('Resume not found', 404)
  }

  // Check if user owns the resume
  if (originalResume.user_id !== req.user.userId) {
    throw createError('Access denied', 403)
  }

  // Check user's resume limit
  const userResumes = await Resume.countByUserId(req.user.userId)
  const user = await User.findById(req.user.userId)
  
  const maxResumes = user?.subscription_status === 'premium' ? 50 : 3
  if (userResumes >= maxResumes) {
    throw createError(`Resume limit reached. Maximum ${maxResumes} resumes allowed.`, 403)
  }

  const duplicatedResume = await Resume.create({
    user_id: req.user.userId,
    title: `${originalResume.title} (Copy)`,
    data: originalResume.data,
    template_id: originalResume.template_id
  })

  res.status(201).json({
    message: 'Resume duplicated successfully',
    resume: {
      id: duplicatedResume.id,
      title: duplicatedResume.title,
      template_id: duplicatedResume.template_id,
      created_at: duplicatedResume.created_at
    }
  })
}))

// Export resume (PDF)
router.post('/:id/export', requirePremium, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const resume = await Resume.findById(req.params.id)
  if (!resume) {
    throw createError('Resume not found', 404)
  }

  // Check if user owns the resume
  if (resume.user_id !== req.user.userId) {
    throw createError('Access denied', 403)
  }

  // Generate PDF (this would integrate with a PDF generation service)
  const pdfBuffer = await Resume.generatePDF(resume.data, resume.template_id)

  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="${resume.title}.pdf"`)
  res.send(pdfBuffer)
}))

// Make resume public/private
router.patch('/:id/visibility', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createError('Authentication required', 401)
  }

  const { is_public } = req.body

  const resume = await Resume.findById(req.params.id)
  if (!resume) {
    throw createError('Resume not found', 404)
  }

  // Check if user owns the resume
  if (resume.user_id !== req.user.userId) {
    throw createError('Access denied', 403)
  }

  const updatedResume = await Resume.update(req.params.id, { is_public })

  res.json({
    message: `Resume is now ${is_public ? 'public' : 'private'}`,
    resume: {
      id: updatedResume.id,
      is_public: updatedResume.is_public
    }
  })
}))

export { resumeRoutes as router }
