import path from 'path'
import Module from 'module'
import knex from 'knex'
import { logger } from './logger'

// Die Produktiv-Datenbank hat die Migration unter dem Namen
// 2024_01_01_000000_initial_complete.ts gespeichert. Die Datei ist
// CommonJS, Node lädt die Endung .ts deshalb wie JavaScript.
const moduleExtensions = (Module as unknown as {
  _extensions: Record<string, (mod: NodeModule, filename: string) => void>
})._extensions
if (!moduleExtensions['.ts']) {
  moduleExtensions['.ts'] = moduleExtensions['.js']
}

function migrationsDirectory() {
  return process.env.KNEX_MIGRATIONS_DIR || path.join(process.cwd(), 'migrations')
}

function createKnex() {
  return knex({
    client: 'postgresql',
    connection: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'steuer_fair',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    },
    migrations: {
      directory: migrationsDirectory(),
      loadExtensions: ['.ts', '.js'],
    },
  })
}

export async function migrateIfNeeded() {
  const db = createKnex()
  try {
    const [, pending] = await db.migrate.list()
    if (pending.length === 0) {
      logger.info('Keine ausstehenden Migrationen gefunden')
      return
    }
    logger.info('Ausstehende Migrationen gefunden, führe Migration aus')
    const [batchNo, log] = await db.migrate.latest()
    logger.info('Migrationen erfolgreich ausgeführt', { batchNo, log })
  } catch (error) {
    logger.error('Datenbank-Migration fehlgeschlagen', {
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
    throw error
  } finally {
    await db.destroy()
  }
}
