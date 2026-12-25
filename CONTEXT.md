# CloudWise — Technical Context (`CONTEXT.md`)

### QUICK PROJECT CONTEXT

- **Project:** CloudWise — Cloud Service-Model & Cost Advisor (Cloud Hackathon 2026, Problem 2, Course 25VA302).
- **Location:** `D:\Cloud Project`
- **Stack:** Node.js (v24) + Express backend (`server/`), React 18 + Vite + Tailwind CSS + Recharts + Lucide icons frontend (`src/`).
- **Architecture:** Single-service Express server serving REST APIs (`/api/*`) and built React SPA (`dist/`). Currently persists scenarios to local JSON (`data/scenarios.json`); **migration to Neon PostgreSQL is pending**.
- **Constraints:** Zero-cost deployment only (no credit card), stateless backend required, public GitHub repo, accessible for 7 days post-submission.
- **Current Status:** Official ABES Cloud rate card applied & verified. Live Neon PostgreSQL persistence verified. Git initialized and pushed to `https://github.com/Yashrai001/CloudWise.git` (commit `7100272`). `/health` and `/api/health` verified returning real commit hash. Ready for Render deployment.

---

## 1. Project Overview & Problem Statement

CloudWise helps early-stage startups, student entrepreneurs, small businesses, and developers select suitable cloud infrastructure through workload analysis, 5-way monthly cost comparison, and 24-hour elastic scaling simulation.

## 2. Functional Requirements (FR-01 to FR-08)

- **FR-01 (Workload Configuration):** Name, users, category, 24-hour traffic curve (4 templates: `College ERP`, `Food Delivery`, `E-commerce`, `Uniform Traffic` + manual edit), storage (GB), transfer (GB), OS-level control flag, on-campus residency flags.
- **FR-02 (Recommendation Engine):** Service Models (`IaaS`, `PaaS`, `SaaS`) and Deployment Models (`Public`, `Private`, `Hybrid`, `Community`) with explanations.
- **FR-03 (Monthly Cost Calculator):** On-Demand IaaS, Reserved IaaS, PaaS, SaaS, On-Premise. Displays compute, storage, transfer, and total monthly cost (30-day / 720-hour month).
- **FR-04 (Elastic Scaling Simulator):** 24-hour traffic curve, min 1 instance, 70% target utilisation, 1-hour scale-up delay, compare vs fixed peak, hourly chart, over-provisioning waste %, estimated money saved, SLA breach hours.
- **FR-05 (Scenario Management):** Save, list, open via unique `/scenario/:id` URL, delete, and compare any two saved scenarios.
- **FR-06 (REST API):** `POST /api/estimate` returning complete JSON result.
- **FR-07 (Health Check):** `GET /api/health` returning `{ roll_no, problem: 2, commit }`.
- **FR-08 (How We Decide):** Page documenting all recommendation rules, formulas, scaling delay, and cost assumptions.

## 3. Technology Stack & Dependencies

- **Backend:** Express `^4.21.2`, `cors ^2.8.5`, `dotenv ^16.4.7`.
- **Frontend:** React `^18.3.1`, React Router DOM `^6.28.0`, Recharts `^2.15.0`, Lucide React `^0.469.0`.
- **Build/Styling:** Vite `^6.0.5`, Tailwind CSS `^3.4.17`, PostCSS, Autoprefixer.
- `pg` (installed) for Neon PostgreSQL connection pooling (`max: 5`).

## 4. Architecture

Single Node.js/Express service:
- Serves `/api/*` REST routes.
- Serves static built frontend from `dist/` with SPA fallback for client routes (`/`, `/scenarios`, `/scenario/:id`, `/compare`, `/how-we-decide`).

## 5. Folder & File Structure

```text
D:\Cloud Project\
├── .env.example
├── .gitignore
├── CONTEXT.md
├── IMPLEMENTATION_PLAN.md
├── README.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── server/
│   ├── engine.js        # Rate card, templates, validation, recommendation, scaling, costs, bonus
│   ├── index.js         # Express server & REST API routes
│   └── storage.js       # Local JSON scenario store (to be migrated to Neon PostgreSQL)
└── src/
    ├── App.jsx          # Router & layout shell
    ├── api.js           # Frontend API client + duplicated TRAFFIC_TEMPLATES
    ├── index.css        # Tailwind entry
    ├── main.jsx         # React mount
    ├── components/
    │   └── ResultsDashboard.jsx
    └── pages/
        ├── AnalyzerPage.jsx
        ├── ComparePage.jsx
        ├── HowWeDecidePage.jsx
        ├── ScenarioDetailPage.jsx
        └── ScenariosPage.jsx
```

## 6. Backend Implementation Details

- `server/engine.js`: Pure calculation module (stateless). Validates input, produces recommendations, runs 24-hour scaling simulation with 1-hour delay, computes 5-way costs, break-even analysis, and mixed IaaS plan.
- `server/storage.js`: Synchronous `fs` read/write to `data/scenarios.json` using `crypto.randomUUID()`. **Not stateless.**
- `server/index.js`: Express server on `process.env.PORT || 3000`. Reads commit hash from `GIT_COMMIT`, `RENDER_GIT_COMMIT`, or `git rev-parse --short HEAD` (fallback `'dev'`).

## 7. Frontend Implementation Details

- **Routes:**
  - `/` → `AnalyzerPage.jsx`
  - `/scenarios` → `ScenariosPage.jsx`
  - `/scenario/:id` → `ScenarioDetailPage.jsx`
  - `/compare` → `ComparePage.jsx`
  - `/how-we-decide` → `HowWeDecidePage.jsx`
- Uses Recharts for 24-hour elastic scaling line chart, monthly cost stacked bar chart, break-even cumulative line chart, and scenario comparison bar chart.

## 8. Database Architecture & Schema

- **Current:** Local JSON array at `data/scenarios.json` (non-stateless; resets on ephemeral hosts).
- **Planned (Neon PostgreSQL):**
  ```sql
  CREATE TABLE IF NOT EXISTS scenarios (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    service_model TEXT NOT NULL,
    deployment_model TEXT NOT NULL,
    payload JSONB NOT NULL,
    result JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  ```

## 9. API Endpoints

| Method | Path | Description | Status |
|---|---|---|---|
| `GET` | `/health` | Returns `{ roll_no, problem: 2, commit }` | Implemented & verified |
| `GET` | `/api/health` | Returns `{ roll_no, problem: 2, commit }` | Implemented & verified |
| `GET` | `/api/rate-card` | Returns ABES Cloud `rateCard` and `templates` | Implemented |
| `POST` | `/api/estimate` | Validates workload JSON, returns full estimation result | Implemented |
| `GET` | `/api/scenarios` | Lists all saved scenarios | Implemented |
| `POST` | `/api/scenarios` | Validates, estimates, saves scenario with UUID (`201`) | Implemented |
| `GET` | `/api/scenarios/:id` | Retrieves scenario by UUID (`404` if missing) | Implemented |
| `DELETE` | `/api/scenarios/:id` | Deletes scenario by UUID (`404` if missing) | Implemented |

## 10. Environment Variables

Defined in `.env.example` (never store actual secrets):
- `ROLL_NO` — Student roll number returned by `/api/health`
- `PROBLEM` — Problem number (`2`)
- `PORT` — Server port (default `3000`)
- *(Planned)* `DATABASE_URL` — Neon PostgreSQL connection string (`?sslmode=require`)
- *(Planned)* `GIT_COMMIT` — Commit hash override for deployed environments

## 11. ABES Cloud Rate Card & System Parameters (Official)

- Currency: INR (`₹`), 30-day month = `720` hours.
- **IaaS Small:** `₹4/hour`, `100 req/s` (default scaling baseline).
- **IaaS Medium:** `₹8/hour`, `200 req/s`.
- **IaaS Large:** `₹16/hour`, `400 req/s`.
- **Reserved IaaS:** `40%` discount on compute (`₹2.40/hour` for Small), committed for all `720` hours.
- **PaaS:** `₹6/hour`, `150 req/s`.
- **SaaS:** `₹150/user/month`.
- **On-Premise:** `₹2,40,000` over `36` months (`₹6,666.67/mo`) + `₹3,000/mo` = `₹9,666.67/mo`.
- **Storage:** `₹2/GB-month` across all models.
- **Data transfer out:** `₹5/GB` across all models.
- Target utilisation: `0.70`, Minimum instances: `1`, Scale-up delay: `1` hour, Scale-down: immediate.

## 12. Cost Calculation Assumptions & Formulas

- `On-Demand IaaS`: `monthlyInstanceHoursElastic × 8.5 + storage + transfer`
- `Reserved IaaS` *(known bug: billed on `fixedHours`)*: `monthlyInstanceHoursFixed × 5.1 + storage + transfer`
- `PaaS`: `monthlyInstanceHoursElastic × 11.0 + storage + transfer`
- `SaaS`: `users × 45 + storage + transfer`
- `On-Premise`: `32000 + storage + transfer`

## 13. Elastic Scaling Algorithm

- `required[h] = MAX(1, CEILING(rps[h] / (100 × 0.70)))`
- Hour `0` starts at `required[0]`.
- For hours `1..23`, `running = MAX(1, running + pendingScaleUp)` where `pendingScaleUp` was queued in the previous hour.
- SLA breach if `running < required`.
- `overProvisioningPct = ((fixedPeakHours - elasticHours) / fixedPeakHours) × 100`
- `estimatedMonthlySavings = (fixedPeakHours - elasticHours) × 30 × 8.5`

## 14. Recommendation Engine Rules

- **Service Model:** `requiresOsControl` → `IaaS`; else `isStandardizedApp` or SaaS category → `SaaS`; else `PaaS`.
- **Deployment Model:** `mustStayOnCampus` → `Private`; else `sharedAcrossOrgs` → `Community`; else `sensitiveDataOnCampus` → `Hybrid`; else `Public`.

## 15. Completed Features

- FR-01 Workload Configuration + 4 traffic templates + manual 24-hour editor.
- FR-02 Recommendation Engine with explanations.
- FR-03 5-way Monthly Cost Calculator.
- FR-04 Elastic Scaling Simulator with 1-hour delay & SLA breach detection.
- FR-05 Scenario Management UI & API (currently JSON-backed).
- FR-06 `POST /api/estimate`.
- FR-07 `GET /api/health`.
- FR-08 `How We Decide` page.
- Bonus: Break-even analysis & Mixed Reserved + On-Demand IaaS plan.

## 16. Current Application Status

Builds cleanly (`npm run build` passes). Core calculation engine verified via Node CLI test. Not yet connected to Neon PostgreSQL, not yet initialized as a Git repo, and not yet deployed.

## 17. Known Issues & Limitations

1. **Reserved IaaS cost basis bug:** Billed on `fixedHours` while On-Demand is billed on `elasticHours`, making Reserved more expensive on spiky workloads (`₹24,732` vs `₹18,865` on `College ERP`).
2. **Non-stateless storage:** `data/scenarios.json` loses data on ephemeral free-tier restarts and has no concurrency protection.
3. **Missing `GET /health` alias:** Only `/api/health` exists.
4. **Missing Express JSON error handler:** Malformed JSON bodies return HTML errors.
5. **Scale-down comment mismatch:** `engine.js` delays scale-down by 1 hour despite comment saying immediate.
6. **Duplicated `TRAFFIC_TEMPLATES`:** Defined in both `server/engine.js` and `src/api.js`.
7. **Git not initialized:** `commit` in `/api/health` returns `'dev'`.

## 18. Zero-Cost Technology & Deployment Restrictions

- Must use free tiers requiring **no credit card**.
- Recommended stack: **Neon PostgreSQL** (DB) + **Render Web Service** (single-service Node/Express serving API + `dist/`).

## 19. Deployment Configuration

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Env vars: `ROLL_NO`, `PROBLEM=2`, `DATABASE_URL`, `NODE_ENV=production`.

## 20. Important Technical Decisions & Reasoning

- **Single-service Express + Vite static build:** Simplifies zero-cost deployment, avoids CORS issues, and ensures `/api/*` and SPA routes share one origin.
- **Pure calculation module (`server/engine.js`):** Keeps backend stateless and enables deterministic CLI/unit testing without starting Express.
- **Temporary JSON store (`server/storage.js`):** Allowed rapid Day-1 prototyping; scheduled for migration to Neon PostgreSQL for production statelessness.

