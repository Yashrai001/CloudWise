import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { estimateWorkload, RATE_CARD, TRAFFIC_TEMPLATES } from './engine.js';
import {
  initStorage,
  getAllScenarios,
  getScenarioById,
  createScenario,
  deleteScenario,
  isValidUUID,
} from './storage.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function getCommitHash() {
  if (process.env.GIT_COMMIT) return process.env.GIT_COMMIT;
  if (process.env.RENDER_GIT_COMMIT) return process.env.RENDER_GIT_COMMIT;
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

function healthPayload() {
  return {
    roll_no: process.env.ROLL_NO || 'YOUR_ROLL_NUMBER',
    problem: Number(process.env.PROBLEM || 2),
    commit: getCommitHash(),
  };
}

// FR-07: Health Check (both /health and /api/health return JSON)
app.get('/health', (_req, res) => {
  res.json(healthPayload());
});

app.get('/api/health', (_req, res) => {
  res.json(healthPayload());
});

// Rate card & templates metadata (source of truth for frontend)
app.get('/api/rate-card', (_req, res) => {
  res.json({ rateCard: RATE_CARD, templates: TRAFFIC_TEMPLATES });
});

// FR-06: Estimate API
app.post('/api/estimate', (req, res) => {
  const result = estimateWorkload(req.body);
  if (!result.ok) {
    return res.status(400).json({ error: 'Validation failed', details: result.errors });
  }
  return res.json(result);
});

// FR-05: Scenario Management (async, PostgreSQL in production)
app.get('/api/scenarios', async (_req, res, next) => {
  try {
    const scenarios = await getAllScenarios();
    return res.json(scenarios);
  } catch (err) {
    return next(err);
  }
});

app.get('/api/scenarios/:id', async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({ error: 'Invalid scenario UUID' });
    }
    const scenario = await getScenarioById(req.params.id);
    if (!scenario) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    return res.json(scenario);
  } catch (err) {
    return next(err);
  }
});

app.post('/api/scenarios', async (req, res, next) => {
  try {
    const result = estimateWorkload(req.body);
    if (!result.ok) {
      return res.status(400).json({ error: 'Validation failed', details: result.errors });
    }
    const saved = await createScenario(req.body, result);
    return res.status(201).json(saved);
  } catch (err) {
    return next(err);
  }
});

app.delete('/api/scenarios/:id', async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({ error: 'Invalid scenario UUID' });
    }
    const removed = await deleteScenario(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// Unknown API route handler
app.use('/api/*', (_req, res) => {
  return res.status(404).json({ error: 'API route not found' });
});

// Serve built frontend in production
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    return res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Global JSON error-handling middleware
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Malformed JSON',
      details: ['Request body must be valid JSON.'],
    });
  }

  if (err && (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === '57P03')) {
    return res.status(503).json({
      error: 'Database unavailable',
      details: ['Unable to connect to PostgreSQL database.'],
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(err?.status || 500).json({
    error: 'Internal server error',
    details: [process.env.NODE_ENV === 'production' ? 'Unexpected server error.' : String(err?.message || err)],
  });
});

async function start() {
  try {
    await initStorage();
    app.listen(PORT, () => {
      console.log(`CloudWise API server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start CloudWise server:', err.message);
    process.exit(1);
  }
}

start();
