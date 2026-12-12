import { Pool } from 'pg'

const globalForDb = globalThis as unknown as { pool?: Pool }

function createPool() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'steuer_fair',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  })

  pool.on('error', (error) => {
    console.error(JSON.stringify({
      level: 'error',
      message: 'Unexpected error on idle client',
      error: error.message,
    }))
  })

  return pool
}

export const pool = globalForDb.pool ?? createPool()

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pool = pool
}
