# CloudWise — Cloud Service-Model & Cost Advisor

**Hackathon:** Cloud Hackathon 2026  
**Problem:** Problem 2 — CloudWise  
**Course:** Fundamental Cloud Computing (25VA302)

CloudWise helps startups, students, and developers choose suitable cloud service and deployment models, estimate monthly costs using the fictional **ABES Cloud rate card**, and simulate 24-hour elastic scaling with a 1-hour scale-up delay.

## Features

- **Workload Configuration (FR-01):** Name, users, category, storage (GB), transfer (GB), OS control & data residency flags, 4 predefined traffic templates (`College ERP`, `Food Delivery`, `E-commerce`, `Uniform Traffic`), and manual editing of all 24 hourly RPS values.
- **Recommendation Engine (FR-02):** Recommends Service Model (`IaaS`, `PaaS`, `SaaS`) and Deployment Model (`Public`, `Private`, `Hybrid`, `Community`) with clear explanations.
- **Monthly Cost Calculator (FR-03):** Calculates compute, storage, transfer, and total monthly cost (30-day month = 720 hours) for On-Demand IaaS, Reserved IaaS, PaaS, SaaS, and On-Premise.
- **Elastic Scaling Simulator (FR-04):** Uses `CEILING(RPS / (100 × 0.70))` with minimum 1 instance and a 1-hour scale-up delay. Reports over-provisioning %, estimated monthly savings, SLA breach hours, and interactive chart.
- **Scenario Management (FR-05):** Save, list, delete, share via unique `/scenario/:id` URL, and compare any two saved scenarios side by side.
- **REST API (FR-06 & FR-07):** `POST /api/estimate` and `GET /api/health`.
- **How We Decide (FR-08):** Transparent documentation of all rules, formulas, and cost assumptions.
- **Bonus Features:**
  - On-Premise vs. Cloud **Break-Even Analysis** (36-month cumulative chart).
  - Automatic **Mixed Reserved + On-Demand IaaS Plan**.

## Quick Start

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3000`.

### Development Mode

Run the API server and Vite dev server in two terminals:

```bash
npm run server
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
ROLL_NO=YOUR_ROLL_NUMBER
PROBLEM=2
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
GIT_COMMIT=
```

- `DATABASE_URL` is **required in production** (`NODE_ENV=production`). The server refuses to start in production without it.
- In local development, if `DATABASE_URL` is omitted, scenarios fall back to `data/scenarios.json`.

## Database Architecture (Neon PostgreSQL)

CloudWise uses Neon PostgreSQL (Free Tier, no credit card required) via `pg` connection pooling (`max: 5`). On startup, `server/storage.js` automatically runs:

```sql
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
```

## Production Deployment Requirements

- **Database:** Neon PostgreSQL Free (`DATABASE_URL` with `?sslmode=require`).
- **Host:** Single Render Web Service (free tier, no credit card).
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Env vars:** `ROLL_NO`, `PROBLEM=2`, `DATABASE_URL`, `NODE_ENV=production`.

## API Endpoints

- `GET /health` & `GET /api/health` — Returns `{ roll_no, problem, commit }` (always JSON)
- `GET /api/rate-card` — Returns the ABES Cloud rate card and traffic templates
- `POST /api/estimate` — Accepts workload JSON and returns recommendations, costs, scaling, and bonus analytics
- `GET /api/scenarios` — Lists all saved scenarios
- `POST /api/scenarios` — Saves a scenario and returns it with a UUID
- `GET /api/scenarios/:id` — Retrieves a saved scenario by ID
- `DELETE /api/scenarios/:id` — Deletes a saved scenario

