import type { User } from '@steuer-fair/shared'
import { pool } from './db'
import { logger } from './logger'

function mapUser(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    loginId: String(row.login_id),
    name: row.name as string | undefined,
    steuernummer: row.steuernummer as string | undefined,
    createdAt: row.created_at as Date,
    lastLogin: row.last_login as Date,
  }
}

export class UserRepository {
  static async findByLoginId(loginId: string): Promise<User | null> {
    try {
      const result = await pool.query(
        'SELECT * FROM user_profiles WHERE login_id = $1',
        [loginId]
      )
      if (result.rows.length === 0) return null
      return mapUser(result.rows[0])
    } catch (error) {
      logger.error('Error finding user by login ID', { error })
      throw error
    }
  }

  static async create(user: Omit<User, 'id' | 'createdAt' | 'lastLogin'>): Promise<User> {
    try {
      const result = await pool.query(
        'INSERT INTO user_profiles (login_id, name, steuernummer) VALUES ($1, $2, $3) RETURNING *',
        [user.loginId, user.name, user.steuernummer]
      )
      return mapUser(result.rows[0])
    } catch (error) {
      logger.error('Error creating user', { error })
      throw error
    }
  }

  static async update(user: User): Promise<User> {
    try {
      const result = await pool.query(
        'UPDATE user_profiles SET name = $1, steuernummer = $2, last_login = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
        [user.name, user.steuernummer, user.id]
      )
      return mapUser(result.rows[0])
    } catch (error) {
      logger.error('Error updating user', { error })
      throw error
    }
  }
}
