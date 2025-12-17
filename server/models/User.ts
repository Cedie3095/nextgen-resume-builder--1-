import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

export interface User {
  id: string
  email: string
  password: string
  name: string
  avatar_url?: string
  subscription_status: 'free' | 'premium' | 'pro'
  subscription_expires_at?: Date
  reset_token?: string
  reset_token_expiry?: Date
  created_at: Date
  updated_at: Date
}

export class UserModel {
  static async create(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
    const query = `
      INSERT INTO users (email, password, name, avatar_url, subscription_status, subscription_expires_at, reset_token, reset_token_expiry)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `
    
    const values = [
      userData.email,
      userData.password,
      userData.name,
      userData.avatar_url || null,
      userData.subscription_status,
      userData.subscription_expires_at || null,
      userData.reset_token || null,
      userData.reset_token_expiry || null
    ]

    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async findById(id: string): Promise<User | null> {
    const query = 'SELECT id, email, name, avatar_url, subscription_status, subscription_expires_at, created_at, updated_at FROM users WHERE id = $1'
    const result = await pool.query(query, [id])
    return result.rows[0] || null
  }

  static async findByIdWithPassword(id: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1'
    const result = await pool.query(query, [id])
    return result.rows[0] || null
  }

  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT id, email, name, avatar_url, subscription_status, subscription_expires_at, created_at, updated_at FROM users WHERE email = $1'
    const result = await pool.query(query, [email])
    return result.rows[0] || null
  }

  static async findByEmailWithPassword(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1'
    const result = await pool.query(query, [email])
    return result.rows[0] || null
  }

  static async findByResetToken(token: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE reset_token = $1 AND reset_token_expiry > NOW()'
    const result = await pool.query(query, [token])
    return result.rows[0] || null
  }

  static async update(id: string, updates: Partial<Omit<User, 'id' | 'password' | 'created_at' | 'updated_at'>>): Promise<User | null> {
    const fields = Object.keys(updates)
    const values = Object.values(updates)
    
    if (fields.length === 0) return this.findById(id)

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')
    const query = `
      UPDATE users 
      SET ${setClause}, updated_at = NOW() 
      WHERE id = $1 
      RETURNING id, email, name, avatar_url, subscription_status, subscription_expires_at, created_at, updated_at
    `
    
    const result = await pool.query(query, [id, ...values])
    return result.rows[0] || null
  }

  static async updatePassword(id: string, hashedPassword: string): Promise<void> {
    const query = 'UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2'
    await pool.query(query, [hashedPassword, id])
  }

  static async delete(id: string): Promise<void> {
    const query = 'DELETE FROM users WHERE id = $1'
    await pool.query(query, [id])
  }

  static async getStats(id: string): Promise<{
    resumes_created: number
    resumes_downloaded: number
    last_active: Date | null
    subscription_status: string
  }> {
    const query = `
      SELECT 
        (SELECT COUNT(*) FROM resumes WHERE user_id = $1) as resumes_created,
        (SELECT COUNT(*) FROM resume_downloads WHERE user_id = $1) as resumes_downloaded,
        last_active,
        subscription_status
      FROM users 
      WHERE id = $1
    `
    
    const result = await pool.query(query, [id])
    return result.rows[0] || {
      resumes_created: 0,
      tempted_downloaded: 0,
      last_active: null,
      subscription_status: 'free'
    }
  }
}

export const User = UserModel
