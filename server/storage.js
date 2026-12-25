import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'scenarios.json');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let pool = null;
let usePostgres = false;
let initialized = false;

export function isValidUUID(id) {
  return typeof id === 'string' && UUID_REGEX.test(id);
}

export function getStorageMode() {
  return usePostgres ? 'postgres' : 'json-file-dev';
}

function ensureLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readLocalScenarios() {
  ensureLocalStore();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const items = JSON.parse(raw);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function writeLocalScenarios(items) {
  ensureLocalStore();
  fs.writeFileSync(DB_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function rowToRecord(row) {
  return {
    id: row.id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    name: row.name,
    category: row.category,
    serviceModel: row.service_model,
    deploymentModel: row.deployment_model,
    ...row.result,
  };
}

export async function initStorage() {
  if (initialized) return getStorageMode();

  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction && !databaseUrl) {
    throw new Error(
      'DATABASE_URL is required in production mode. Refusing to start with local JSON storage.'
    );
  }

  if (databaseUrl) {
    pool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
    });

    await pool.query(`
      CREATE TABLE IF NOT EXISTS scenarios (
        id UUID PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT,
        service_model TEXT,
        deployment_model TEXT,
        payload JSONB NOT NULL,
        result JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    usePostgres = true;
    initialized = true;
    console.log('Storage initialized: Neon PostgreSQL');
  } else {
    ensureLocalStore();
    usePostgres = false;
    initialized = true;
    console.log('Storage initialized: local JSON fallback (development only)');
  }

  return getStorageMode();
}

export async function createScenario(payload, result) {
  if (!initialized) await initStorage();

  const id = crypto.randomUUID();
  const record = {
    id,
    createdAt: new Date().toISOString(),
    name: result.workload.name,
    category: result.workload.category,
    serviceModel: result.recommendation.serviceModel,
    deploymentModel: result.recommendation.deploymentModel,
    ...result,
  };

  if (usePostgres) {
    const query = `
      INSERT INTO scenarios (id, name, category, service_model, deployment_model, payload, result)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, name, category, service_model, deployment_model, result, created_at;
    `;
    const values = [
      id,
      record.name,
      record.category,
      record.serviceModel,
      record.deploymentModel,
      JSON.stringify(payload),
      JSON.stringify(result),
    ];
    const { rows } = await pool.query(query, values);
    return rowToRecord(rows[0]);
  }

  const scenarios = readLocalScenarios();
  scenarios.unshift(record);
  writeLocalScenarios(scenarios);
  return record;
}

export async function getAllScenarios() {
  if (!initialized) await initStorage();

  if (usePostgres) {
    const { rows } = await pool.query(`
      SELECT id, name, category, service_model, deployment_model, result, created_at
      FROM scenarios
      ORDER BY created_at DESC;
    `);
    return rows.map(rowToRecord);
  }

  return readLocalScenarios();
}

export async function getScenarioById(id) {
  if (!initialized) await initStorage();
  if (!isValidUUID(id)) return null;

  if (usePostgres) {
    const { rows } = await pool.query(
      `
      SELECT id, name, category, service_model, deployment_model, result, created_at
      FROM scenarios
      WHERE id = $1;
      `,
      [id]
    );
    return rows[0] ? rowToRecord(rows[0]) : null;
  }

  return readLocalScenarios().find((s) => s.id === id) || null;
}

export async function deleteScenario(id) {
  if (!initialized) await initStorage();
  if (!isValidUUID(id)) return false;

  if (usePostgres) {
    const { rowCount } = await pool.query('DELETE FROM scenarios WHERE id = $1;', [id]);
    return rowCount > 0;
  }

  const scenarios = readLocalScenarios();
  const next = scenarios.filter((s) => s.id !== id);
  if (next.length === scenarios.length) return false;
  writeLocalScenarios(next);
  return true;
}
