# CloudWise

> **Make smarter cloud infrastructure decisions.**

**ABES Cloud Hackathon 2026** · **Problem 2** · **Fundamental Cloud Computing (25VA302)** · **Individual Project**

---

## 1. Project Overview

**CloudWise** is a cloud computing service-model and cost advisor designed to help startups, students, and developers choose suitable cloud infrastructure through workload analysis, 5-way monthly cost comparison, and 24-hour elastic scaling simulation.

### Problem Statement
Early-stage teams often struggle to decide between **IaaS, PaaS, and SaaS**, select an appropriate deployment model (**Public, Private, Hybrid, or Community**), estimate monthly infrastructure expenses, and understand the cost and SLA impact of traffic spikes.

### Solution
CloudWise accepts workload parameters and a 24-hour traffic curve (in requests per second), applies deterministic recommendation rules, simulates elastic scaling with a 1-hour scale-up delay, compares five infrastructure options using the official fictional **ABES Cloud Rate Card**, and persists scenarios in **Neon PostgreSQL** with shareable URLs and side-by-side comparison.

---

## Application Screenshots

### Workload Analyzer
Configure workload parameters, select a predefined 24-hour traffic template, or edit hourly RPS values manually.

![CloudWise Workload Analyzer](docs/screenshots/workload-analyzer.png)

### Results Dashboard
View service and deployment model recommendations, KPI summaries, SLA breach alerts, and the 24-hour elastic scaling chart.

![CloudWise Results Dashboard](docs/screenshots/results-dashboard.png)

### Feature Gallery

| Cost Comparison | Saved Scenarios |
|---|---|
| ![CloudWise Cost Comparison](docs/screenshots/cost-comparison.png)<br>*Five-way monthly cost breakdown, stacked bar chart, and bonus analytics.* | ![CloudWise Saved Scenarios](docs/screenshots/saved-scenarios.png)<br>*Persistent Neon PostgreSQL scenarios with shareable `/scenario/:id` links.* |

| Compare Scenarios | How We Decide |
|---|---|
| ![CloudWise Compare Scenarios](docs/screenshots/compare-scenarios.png)<br>*Side-by-side comparison of any two saved scenarios.* | ![CloudWise How We Decide](docs/screenshots/how-we-decide.png)<br>*Transparent documentation of rules, formulas, scaling delay, and rate card.* |

---

## 2. Live Demo and Repository

- **Live Application:** https://cloudwise-z0py.onrender.com/
- **GitHub Repository:** https://github.com/Yashrai001/CloudWise

---

## 3. Features

### Core Features
- **Workload Configuration (FR-01):** Application name, user count, category, storage (GB), monthly data transfer (GB), OS-level control flag, and data residency/governance flags.
- **24-Hour Traffic Input & Templates (FR-01):** Predefined templates (`College ERP`, `Food Delivery`, `E-commerce`, `Uniform Traffic`) with manual editing of all 24 hourly RPS values.
- **Service Model Recommendation (FR-02):** Recommends `IaaS`, `PaaS`, or `SaaS` with plain-English explanations and conflict warnings when overlapping requirements are selected.
- **Deployment Model Recommendation (FR-02):** Recommends `Public`, `Private`, `Hybrid`, or `Community` Cloud with explicit priority ordering.
- **Five-Way Monthly Cost Comparison (FR-03):** Compares `On-Demand IaaS`, `Reserved IaaS (Small)`, `PaaS`, `SaaS`, and `On-Premise` broken down into compute, storage, data transfer, and total monthly cost (30 days / 720 hours).
- **Elastic Scaling Simulation (FR-04):** Simulates 24-hour auto-scaling with 70% target utilisation, minimum 1 instance, 1-hour scale-up delay, and immediate scale-down.
- **Over-Provisioning & Savings Analysis (FR-04):** Compares elastic provisioning against fixed peak provisioning to calculate over-provisioning waste percentage and estimated monthly savings.
- **SLA Breach Detection (FR-04):** Flags every hour where active instances are below required instances.
- **Scenario Saving & Retrieval (FR-05):** Saves calculated scenarios to Neon PostgreSQL and lists previously saved scenarios.
- **Shareable Scenario URLs (FR-05):** Unique UUID-based routes (`/scenario/:id`) with copy-link support.
- **Scenario Comparison (FR-05):** Side-by-side table and bar chart comparing any two saved scenarios.
- **REST API (FR-06 & FR-07):** Full JSON estimation, scenario CRUD, rate card, and health endpoints.
- **How We Decide Page (FR-08):** Transparent documentation of all recommendation rules, formulas, scaling delay, and cost assumptions.

### Bonus Features (Implemented)
- **Break-Even Analysis:** 36-month cumulative cost chart comparing On-Premise vs. the lowest-cost cloud option.
- **Automatic Mixed Reserved + On-Demand IaaS Plan:** Combines reserved baseline instances (40% compute discount) with on-demand burst capacity for traffic spikes.

---

## 4. Technology Stack

Verified from `package.json`, `server/`, and deployment configuration:

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 6, React Router DOM 6, Tailwind CSS 3, Recharts 2, Lucide React |
| **Backend** | Node.js, Express 4, `cors`, `dotenv` |
| **Database** | PostgreSQL via `pg` (hosted on **Neon PostgreSQL Free**) |
| **Hosting** | **Render Free Tier** (single Web Service serving API + built `dist/`) |

---

## 5. System Architecture

![CloudWise System Architecture](docs/architecture/architecture.png)

Request flow:

`User → React Frontend → Express REST API → Cost Estimation Engine → PostgreSQL Database`

```mermaid
flowchart LR
  User["User / Browser"] --> Frontend["React Frontend (Vite + Tailwind + Recharts)"]
  Frontend -->|"/api/*"| API["Express REST API (server/index.js)"]
  API --> Engine["Cost Estimation & Scaling Engine (server/engine.js)"]
  API --> Storage["Storage Layer (server/storage.js)"]
  Storage -->|"pg Pool (SSL)"| DB[("Neon PostgreSQL")]
```

### Component Roles
- **React Frontend (`src/`):** Responsive single-page UI for workload configuration, interactive Recharts visualisations, scenario management, comparison, and documentation (`/how-we-decide`).
- **Express REST API (`server/index.js`):** Serves `/health`, `/api/*` endpoints, and the static production bundle from `dist/`. Includes UUID validation and global JSON error-handling middleware.
- **Cost Estimation Engine (`server/engine.js`):** Pure, stateless module containing the ABES Cloud rate card, validation, recommendation rules (with conflict detection), 24-hour elastic scaling simulator, 5-way cost calculator, break-even analysis, and mixed IaaS planner.
- **PostgreSQL Storage Layer (`server/storage.js`):** Uses a `pg` connection pool (`max: 5`) with SSL support to persist scenarios in Neon PostgreSQL (`CREATE TABLE IF NOT EXISTS scenarios`). Refuses to start in production if `DATABASE_URL` is missing. Falls back to `data/scenarios.json` only during local development when `DATABASE_URL` is unset.

---

## 6. Cloud Computing Concepts

### Service Models
- **IaaS (Infrastructure as a Service):** Provides virtual machines, networking, and OS-level control. Recommended when **`requiresOsControl`** is enabled.
- **PaaS (Platform as a Service):** Managed application runtime without OS administration. Recommended for custom applications that do not require OS-level control.
- **SaaS (Software as a Service):** Ready-to-use, standardised software billed per user. Recommended when **`isStandardizedApp`** is enabled or a SaaS category (`Email & Collaboration`, `CRM`, `HR / Payroll`, `Standardized SaaS`) is selected.

> **Conflict priority:** If both OS-level control and a standardised/SaaS app are selected, **IaaS** takes priority and CloudWise displays an explicit conflict warning.

### Deployment Models
- **Private Cloud:** Dedicated on-campus infrastructure. Recommended when **`mustStayOnCampus`** is enabled (highest priority).
- **Community Cloud:** Shared infrastructure with common governance across organisations. Recommended when **`sharedAcrossOrgs`** is enabled.
- **Hybrid Cloud:** Combines on-campus sensitive data with public cloud application components. Recommended when **`sensitiveDataOnCampus`** is enabled.
- **Public Cloud:** Elastic, pay-as-you-go cloud infrastructure. Recommended when no strict residency or multi-org governance constraints apply.

> **Conflict priority:** `mustStayOnCampus` overrides `sharedAcrossOrgs` and `sensitiveDataOnCampus`, with explicit explanation messages returned in `recommendation.conflicts`.

---

## 7. ABES Cloud Rate Card

Verified directly from `server/engine.js`:

| Resource | Rate | Capacity / Basis |
|---|---:|---|
| IaaS Small | ₹4/hour | 100 req/s (default scaling baseline) |
| IaaS Medium | ₹8/hour | 200 req/s |
| IaaS Large | ₹16/hour | 400 req/s |
| Reserved IaaS | 40% compute discount | ₹2.40/hour for Small, committed for all 720 hours |
| PaaS | ₹6/hour | 150 req/s |
| SaaS | ₹150/user/month | Per user subscription |
| Storage | ₹2/GB/month | Applied to all 5 models |
| Data Transfer | ₹5/GB | Applied to all 5 models |
| On-Premise | ₹2,40,000 over 36 months + ₹3,000/month | ₹9,666.67/month amortized |

- **Billing month:** `30 days` = **`720 hours`**.
- **Currency:** INR (`₹`).

---

## 8. Cost Estimation Methodology

Every model reports `compute`, `storage`, `transfer`, and `total` for a 30-day (720-hour) month:

- **Compute Cost:**
  - *On-Demand IaaS (Small):* `elasticInstanceHoursMonth × ₹4.00`
  - *Reserved IaaS (Small):* `peakInstances × 720 × ₹2.40` (40% discount on **compute only**, committed for all 720 hours)
  - *PaaS:* `paasElasticInstanceHoursMonth × ₹6.00` (using 150 req/s capacity at 70% target utilisation)
  - *SaaS:* `users × ₹150` — **Note:** this is a per-user **subscription cost**, not compute expenditure; the API stores it in the generic `compute` field solely to keep a consistent `{ compute, storage, transfer, total }` cost structure across all five models.
  - *On-Premise:* `(₹2,40,000 / 36) + ₹3,000 = ₹9,666.67`
- **Storage Cost:** `storageGB × ₹2.00` across all 5 models (**no reserved discount**).
- **Data Transfer Cost:** `transferGB × ₹5.00` across all 5 models (**no reserved discount**).
- **Reserved IaaS Transparency:** The API also returns `equivalentOnDemandFullMonth` (`peakInstances × 720 × ₹4.00`, compute only) so the 40% compute discount is directly verifiable.

---

## 9. Elasticity Simulation

Verified from `simulateElasticScaling()` in `server/engine.js`:

- **Target utilisation:** `70%` (`0.70`).
- **Minimum instances:** `1`.
- **Instance capacity (IaaS Small):** `100 req/s` → effective capacity at 70% utilisation is **`70 req/s`**.
- **Scale-up delay:** **`1 hour`** (new instances requested during hour *t* become active in hour *t + 1*).
- **Scale-down behaviour:** **Immediate** when demand drops (never below `1` instance).
- **SLA breach detection:** An hour is flagged as an SLA breach whenever `activeInstances < requiredInstances`.

### Actual Formula
```js
requiredInstances = Math.max(1, Math.ceil(rps / (100 * 0.7)))
```

### Over-Provisioning Waste & Savings
```js
overProvisioningPct = ((totalFixedPeakInstanceHours - totalElasticInstanceHours) / totalFixedPeakInstanceHours) * 100
estimatedMonthlySavings = Math.round((monthlyInstanceHoursFixed - monthlyInstanceHoursElastic) * 4.0)
```

---

## 10. Scaling to 800 Users

In CloudWise, **number of users** drives **SaaS per-user pricing** (`800 × ₹150 = ₹1,20,000/mo`), while **requests per second (RPS)** drives **compute scaling**. Users are never confused with RPS.

Using the `College ERP` template with **800 users**, **200 GB storage**, **400 GB transfer**, and `sensitiveDataOnCampus: true` (exact output from `server/engine.js`):

- **Recommendation:** `PaaS` + `Hybrid Cloud`
- **Peak Instances (IaaS Small):** `6` (at 380 RPS: `CEILING(380 / 70) = 6`)
- **Elastic Over-Provisioning Waste:** `59.7%`
- **Estimated Monthly Savings (vs. fixed peak):** `₹10,320`
- **SLA Breach Hours (due to 1-hour scale-up delay):** `7, 8, 9, 10, 14, 15`
- **Monthly Cost Breakdown:**
  - On-Demand IaaS: **`₹9,360`** (compute `₹6,960` + storage `₹400` + transfer `₹2,000`)
  - Reserved IaaS (Small): **`₹12,768`** (compute `₹10,368` + storage `₹400` + transfer `₹2,000`)
  - PaaS (150 req/s): **`₹11,040`** (compute `₹8,640` + storage `₹400` + transfer `₹2,000`)
  - SaaS (800 users): **`₹1,22,400`** (compute `₹1,20,000` + storage `₹400` + transfer `₹2,000`)
  - On-Premise: **`₹12,066.67`** (compute `₹9,666.67` + storage `₹400` + transfer `₹2,000`)
- **Bonus — Mixed IaaS Plan (`₹8,208/mo`):**
  - Instead of reserving all `6` peak instances 24×7, CloudWise reserves **`1` baseline instance** (the minimum active instance count across the 24-hour curve) at the **40% discounted reserved compute rate** (`720 hrs × ₹2.40 = ₹1,728`).
  - Additional traffic above baseline is served by **`1,020` on-demand burst instance-hours/month** (`1,020 hrs × ₹4.00 = ₹4,080`).
  - Adding storage (`200 GB × ₹2.00 = ₹400`) and data transfer (`400 GB × ₹5.00 = ₹2,000`) gives **`₹1,728 + ₹4,080 + ₹400 + ₹2,000 = ₹8,208/mo`** — cheaper than both pure On-Demand (`₹9,360`) and full-peak Reserved (`₹12,768`).

---

## 11. API Documentation

Verified directly from `server/index.js`:

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Returns `{ roll_no, problem, commit }` (JSON) |
| `GET` | `/api/health` | Returns `{ roll_no, problem, commit }` (JSON) |
| `GET` | `/api/rate-card` | Returns `{ rateCard, templates }` |
| `POST` | `/api/estimate` | Validates workload JSON and returns full estimation result |
| `GET` | `/api/scenarios` | Lists all saved scenarios (ordered newest first) |
| `POST` | `/api/scenarios` | Validates, estimates, saves scenario with UUID (`201`) |
| `GET` | `/api/scenarios/:id` | Retrieves a scenario by UUID (`400` invalid UUID, `404` not found) |
| `DELETE` | `/api/scenarios/:id` | Deletes a scenario by UUID (`200 { deleted: true }`) |

### Example `POST /api/estimate` Request
```json
{
  "name": "ABES Campus Portal",
  "users": 800,
  "category": "Campus ERP",
  "trafficCurve": [15,10,8,8,10,20,45,95,210,320,380,350,240,280,340,360,290,180,110,80,60,45,30,20],
  "storageGB": 200,
  "transferGB": 400,
  "requiresOsControl": false,
  "mustStayOnCampus": false,
  "sensitiveDataOnCampus": true,
  "sharedAcrossOrgs": false,
  "isStandardizedApp": false
}
```

### Example `POST /api/estimate` Response (abbreviated)
```json
{
  "ok": true,
  "recommendation": {
    "serviceModel": "PaaS",
    "deploymentModel": "Hybrid",
    "conflicts": []
  },
  "costs": [
    { "id": "on-demand-iaas", "name": "On-Demand IaaS", "compute": 6960, "storage": 400, "transfer": 2000, "total": 9360 },
    { "id": "reserved-iaas", "name": "Reserved IaaS (Small)", "compute": 10368, "storage": 400, "transfer": 2000, "total": 12768 },
    { "id": "paas", "name": "PaaS", "compute": 8640, "storage": 400, "transfer": 2000, "total": 11040 },
    { "id": "saas", "name": "SaaS", "compute": 120000, "storage": 400, "transfer": 2000, "total": 122400 },
    { "id": "on-premise", "name": "On-Premise", "compute": 9666.67, "storage": 400, "transfer": 2000, "total": 12066.67 }
  ],
  "overProvisioningPct": 59.7,
  "estimatedMonthlySavings": 10320,
  "slaBreachHours": [7, 8, 9, 10, 14, 15]
}
```

---

## 12. Database

- **Provider:** Neon PostgreSQL (serverless Postgres).
- **Schema (`server/storage.js`):**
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
- **UUID IDs:** Generated with `crypto.randomUUID()` and validated before database queries.
- **JSONB Storage:** Stores the original request `payload` and full calculated `result`.
- **Persistence:** Verified live against Neon PostgreSQL across backend restarts.

---

## 13. Installation and Local Setup

```bash
git clone https://github.com/Yashrai001/CloudWise.git
cd CloudWise
npm install
```

Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

```env
ROLL_NO=YOUR_ROLL_NUMBER
PROBLEM=2
DATABASE_URL=
GIT_COMMIT=
```

Start the application using the scripts in `package.json`:

```bash
npm run build
npm start
```

For development mode (two terminals):

```bash
npm run server
npm run dev
```

---

## 14. Deployment

- **GitHub Repository:** https://github.com/Yashrai001/CloudWise
- **Hosting:** Render Web Service (Free Tier)
- **Database:** Neon PostgreSQL (Free Tier)
- **Build Command:** `npm install --include=dev && npm run build`
- **Start Command:** `npm start`
- **Required Environment Variables:** `ROLL_NO`, `PROBLEM=2`, `DATABASE_URL`, `NODE_ENV=production` (optional: `GIT_COMMIT`).

> **Free-tier note:** Render Free services spin down after inactivity, causing a cold start on the next request. Neon Free has storage and compute usage limits.

---

## 15. Proof of Zero Cost

This deployment uses only free-tier services:
- **Render Free** (Web Service)
- **Neon Free** (PostgreSQL)
- **GitHub Free** (Source Control)

No paid cloud infrastructure or paid third-party API is required for the current deployment. Usage is subject to each provider's free-tier limits (not unlimited).

---

## 16. Project Limitations

- Free Render services may sleep after inactivity and experience cold-start latency.
- Neon Free has storage, connection, and compute limits.
- Performance depends on free-tier resource allocations.
- All cost calculations use the fictional **ABES Cloud Rate Card**, not real AWS/Azure/GCP quotations.

---

## 17. Future Improvements

- PDF scenario report export.
- Optional AI workload description parser.
- IaaS instance-size selector (`Small` / `Medium` / `Large`) directly in the UI.
- Export scenario comparison as CSV/JSON.
- Automated unit and integration test suite in CI.

---

## 18. Important Links

- **Live Application:** https://cloudwise-z0py.onrender.com/
- **GitHub Repository:** https://github.com/Yashrai001/CloudWise
- **Health Endpoint:** https://cloudwise-z0py.onrender.com/health
- **API Health Endpoint:** https://cloudwise-z0py.onrender.com/api/health

---

## 19. Declaration

I declare that **CloudWise** is an individual student project developed for the **ABES Cloud Hackathon 2026** (Fundamental Cloud Computing, `25VA302`).

---

## 20. AI Tools Used

- **Antigravity** and **ChatGPT** were used as development assistance tools for code structuring, verification, debugging, and documentation review.
