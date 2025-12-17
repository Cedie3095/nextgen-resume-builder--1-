import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

export interface Payment {
  id: string
  user_id: string
  stripe_payment_intent_id: string
  amount: number
  currency: string
  plan_type: 'premium' | 'pro'
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  stripe_receipt_url?: string
  created_at: Date
  updated_at: Date
}

export class PaymentModel {
  static async create(paymentData: Omit<Payment, 'id' | 'created_at' | 'updated_at'>): Promise<Payment> {
    const query = `
      INSERT INTO payments (user_id, stripe_payment_intent_id, amount, currency, plan_type, status, stripe_receipt_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `
    
    const values = [
      paymentData.user_id,
      paymentData.stripe_payment_intent_id,
      paymentData.amount,
      paymentData.currency,
      paymentData.plan_type,
      paymentData.status,
      paymentData.stripe_receipt_url || null
    ]

    const result = await pool.query(query, values)
    return result.rows[0]
  }

  static async findById(id: string): Promise<Payment | null> {
    const query = 'SELECT * FROM payments WHERE id = $1'
    const result = await pool.query(query, [id])
    return result.rows[0] || null
  }

  static async findByStripeId(stripePaymentIntentId: string): Promise<Payment | null> {
    const query = 'SELECT * FROM payments WHERE stripe_payment_intent_id = $1'
    const result = await pool.query(query, [stripePaymentIntentId])
    return result.rows[0] || null
  }

  static async findByUserId(userId: string): Promise<Payment[]> {
    const query = 'SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC'
    const result = await pool.query(query, [userId])
    return result.rows
  }

  static async update(id: string, updates: Partial<Omit<Payment, 'id' | 'user_id' | 'stripe_payment_intent_id' | 'created_at' | 'updated_at'>>): Promise<Payment | null> {
    const fields = Object.keys(updates)
    const values = Object.values(updates)
    
    if (fields.length === 0) return this.findById(id)

    const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')
    const query = `
      UPDATE payments 
      SET ${setClause}, updated_at = NOW() 
      WHERE id = $1 
      RETURNING *
    `
    
    const result = await pool.query(query, [id, ...values])
    return result.rows[0] || null
  }

  static async getTotalRevenue(): Promise<number> {
    const query = 'SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = $1'
    const result = await pool.query(query, ['completed'])
    return parseFloat(result.rows[0].total)
  }

  static async getRevenueByPeriod(startDate: Date, endDate: Date): Promise<number> {
    const query = `
      SELECT COALESCE(SUM(amount), 0) as total 
      FROM payments 
      WHERE status = $1 AND created_at BETWEEN $2 AND $3
    `
    const result = await pool.query(query, ['completed', startDate, endDate])
    return parseFloat(result.rows[0].total)
  }

  static async getSubscriptionStats(): Promise<{
    premium_count: number
    pro_count: number
    free_count: number
  }> {
    const query = `
      SELECT 
        subscription_status,
        COUNT(*) as count
      FROM users 
      GROUP BY subscription_status
    `
    
    const result = await pool.query(query)
    const stats = {
      premium_count: 0,
      pro_count: 0,
      free_count: 0
    }
    
    result.rows.forEach(row => {
      stats[`${row.subscription_status}_count` as keyof typeof stats] = parseInt(row.count)
    })
    
    return stats
  }
}

export const Payment = PaymentModel
