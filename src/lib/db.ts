import initSqlJs, { type Database } from 'sql.js'
import type { QueueInputs } from './queueing'

export interface Scenario {
  id: number
  name: string
  notes: string
  lambda: number
  mu: number
  c: number
  c1: number
  c2: number
  createdAt: string
}

export type NewScenario = Omit<Scenario, 'id' | 'createdAt'>

const DB_STORAGE_KEY = 'acopio-amigo-sqlite-db'

let dbPromise: Promise<Database> | null = null

async function loadPersistedBytes(): Promise<Uint8Array | undefined> {
  const raw = localStorage.getItem(DB_STORAGE_KEY)
  if (!raw) return undefined
  const binary = atob(raw)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function persist(db: Database): void {
  const bytes = db.export()
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  localStorage.setItem(DB_STORAGE_KEY, btoa(binary))
}

async function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const SQL = await initSqlJs({ locateFile: (file) => `/${file}` })
      const existing = await loadPersistedBytes()
      const db = existing ? new SQL.Database(existing) : new SQL.Database()
      db.run(`
        CREATE TABLE IF NOT EXISTS scenarios (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          lambda REAL NOT NULL,
          mu REAL NOT NULL,
          c INTEGER NOT NULL,
          c1 REAL NOT NULL,
          c2 REAL NOT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `)
      if (!existing) persist(db)
      return db
    })()
  }
  return dbPromise
}

function rowToScenario(row: Record<string, unknown>): Scenario {
  return {
    id: row.id as number,
    name: row.name as string,
    notes: row.notes as string,
    lambda: row.lambda as number,
    mu: row.mu as number,
    c: row.c as number,
    c1: row.c1 as number,
    c2: row.c2 as number,
    createdAt: row.created_at as string,
  }
}

export async function listScenarios(): Promise<Scenario[]> {
  const db = await getDb()
  const result = db.exec('SELECT * FROM scenarios ORDER BY created_at DESC;')
  if (result.length === 0) return []
  const { columns, values } = result[0]
  return values.map((row) => {
    const obj: Record<string, unknown> = {}
    columns.forEach((col, i) => (obj[col] = row[i]))
    return rowToScenario(obj)
  })
}

export async function saveScenario(scenario: NewScenario): Promise<void> {
  const db = await getDb()
  db.run(
    `INSERT INTO scenarios (name, notes, lambda, mu, c, c1, c2) VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [scenario.name, scenario.notes, scenario.lambda, scenario.mu, scenario.c, scenario.c1, scenario.c2],
  )
  persist(db)
}

export async function deleteScenario(id: number): Promise<void> {
  const db = await getDb()
  db.run('DELETE FROM scenarios WHERE id = ?;', [id])
  persist(db)
}

export function scenarioToQueueInputs(scenario: Scenario): QueueInputs {
  return { lambda: scenario.lambda, mu: scenario.mu, c: scenario.c }
}

export function exportScenarios(scenarios: Scenario[]): string {
  return JSON.stringify(scenarios, null, 2)
}

export async function importScenarios(json: string): Promise<number> {
  const parsed = JSON.parse(json) as Partial<Scenario>[]
  let imported = 0
  for (const item of parsed) {
    if (
      typeof item.name !== 'string' ||
      typeof item.lambda !== 'number' ||
      typeof item.mu !== 'number' ||
      typeof item.c !== 'number'
    ) {
      continue
    }
    await saveScenario({
      name: item.name,
      notes: typeof item.notes === 'string' ? item.notes : '',
      lambda: item.lambda,
      mu: item.mu,
      c: item.c,
      c1: typeof item.c1 === 'number' ? item.c1 : 0,
      c2: typeof item.c2 === 'number' ? item.c2 : 0,
    })
    imported++
  }
  return imported
}
