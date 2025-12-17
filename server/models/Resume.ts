import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

export interface Resume {
  id: string
  user_id: string
  title: string
  data: any // CVData type
  template_id: string
  is_public: boolean
  created_at: Date
  updated_at: Date
}

export class ResumeModel {
  static async create(resumeData: Omit<Resume, 'id' | 'created_at' | 'updated_at'>): Promise<Resume> {
    const query = `
      INSERT INTO resumes (user_id, title, data, template_id, is_public)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `
    
    const values = [
      resumeData.user_id,
      resumeData.title,
      JSON.stringify(resumeData.data),
      resumeData.template_id,
      resumeData.is_public || false
    ]

    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async findById(id: string): Promise<Resume | null> {
    const query = 'SELECT * FROM resumes WHERE id = $1'
    const result = await pool.query(query, [id])
    return result.rows[0] || null
  }

  static async findByUserId(userId: string): Promise<Resume[]> {
    const query = 'SELECT * FROM resumes WHERE user_id = $1 ORDER BY updated_at DESC'
    const result = await pool.query(query, [userId])
    return result.rows
  }

  static async findPublic(): Promise<Resume[]> {
    const query = 'SELECT * FROM resumes WHERE is_public = true ORDER BY updated_at DESC LIMIT 50'
    const result = await pool.query(query)
    return result.rows
  }

  static async countByUserId(userId: string): Promise<number> {
    const query = 'SELECT COUNT(*) FROM resumes WHERE user_id = $1'
    const result = await pool.query(query, [userId])
    return parseInt(result.rows[0].count)
  }

  static async update(id: string, updates: Partial<Omit<Resume, 'id' | 'user_id' | 'created_at' | 'updated_at'>>): Promise<Resume | null> {
    const fields = Object.keys(updates)
    const values = Object.values(updates)
    
    if (fields.length === 0) return this.findById(id)

    // Handle data field separately for JSON conversion
    const setClauses = fields.map((field, index) => {
      if (field === 'data') {
        return `${field} = $${index + 2}::jsonb`
      }
      return `${field} = $${index + 2}`
    }).join(', ')

    const query = `
      UPDATE resumes 
      SET ${setClauses}, updated_at = NOW() 
      WHERE id = $1 
      RETURNING *
    `
    
    const processedValues = values.map(value => 
      typeof value === 'object' && value !== null ? JSON.stringify(value) : value
    )
    
    const result = await pool.query(query, [id, ...processedValues])
    return result.rows[0] || null
  }

  static async delete(id: string): Promise<void> {
    const query = 'DELETE FROM resumes WHERE id = $1'
    await pool.query(query, [id])
  }

  static async generatePDF(data: any, templateId: string): Promise<Buffer> {
    // This would integrate with a PDF generation service
    // For now, return a placeholder
    const pdfContent = `
      Resume PDF Generation
      Template: ${templateId}
      Data: ${JSON.stringify(data, null, 2)}
    `
    
    return Buffer.from(pdfContent)
  }

  static async duplicate(id: string, newTitle: string): Promise<Resume | null> {
    const original = await this.findById(id)
    if (!original) return null

    return this.create({
      user_id: original.user_id,
      title: newTitle,
      data: original.data,
      template_id: original.template_id,
      is_public: false
    })
  }
}

export const Resume = ResumeModel
