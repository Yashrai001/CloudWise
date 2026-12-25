# CloudWise — Implementation Plan (`IMPLEMENTATION_PLAN.md`)

### CURRENT PROJECT STATE

- **Current stage:** Ready for GitHub push & Render deployment.
- **Latest completed task:** Live Neon PostgreSQL connection, automatic table creation, CRUD, restart persistence, edge-case tests, and `npm run build` — **all passed**.
- **Current task:** Ready to initialize Git, push to public GitHub repo, and deploy to Render Free Tier.
- **Next task:** Git init/commit/push, deploy to Render with `ROLL_NO`, `PROBLEM=2`, `DATABASE_URL`, `NODE_ENV=production`, and verify deployed `/health` & `/api/health`.
- **Known blockers:** Git repository not yet initialized (`commit` currently returns `'dev'`).
- **Latest test results:**
  - Live Neon PostgreSQL (`Storage initialized: Neon PostgreSQL`): **PASSED** (auto table creation, create `7831c3a2-28a4-4498-8971-aed86d61b2cf`, get, list `count=1`, **restart persistence verified**, delete `True`, invalid UUID `400`, missing UUID `404`).
  - `npm run build`: **Passed** (`5.07s`).
- **Latest deployment status:** Not yet deployed.

---

## Status Legend

- `[x]` Completed and verified
- `[~]` Implemented but not fully verified
- `[ ]` Pending
- `[!]` Blocked or requires attention

---

## 1. Overall Development Milestones

- [x] **M1 — Project Setup & Core Engine** (2026-12-25)
- [x] **M2 — REST API & Frontend UI (FR-01 to FR-08)** (2026-12-25)
- [~] **M3 — Audit Fixes & Database Migration (Neon PostgreSQL)**
- [ ] **M4 — GitHub Push & Zero-Cost Deployment (Render + Neon)**
- [ ] **M5 — Final Documentation & Hackathon Submission**

## 2. Completed Tasks

- [x] Scaffold React + Vite + Tailwind CSS + Express project (2026-12-25)
- [x] Implement ABES Cloud rate card and 4 predefined traffic templates in `server/engine.js` (2026-12-25)
- [x] Implement FR-02 recommendation engine with explanations (2026-12-25)
- [x] Implement FR-03 5-way monthly cost calculator (2026-12-25)
- [x] Implement FR-04 elastic scaling simulator with 1-hour delay & SLA breaches (2026-12-25)
- [x] Implement bonus break-even analysis & mixed Reserved + On-Demand IaaS plan (2026-12-25)
- [x] Implement FR-06 (`POST /api/estimate`) and FR-07 (`GET /api/health`) endpoints (2026-12-25)
- [x] Implement Analyzer, Scenarios, Scenario Detail, Compare, and How We Decide pages (2026-12-25)
- [x] Run `npm run build` and verify clean production bundle (2026-12-25)
- [x] Run inspection-only audit of codebase (2026-12-25)
- [x] Create `CONTEXT.md` and `IMPLEMENTATION_PLAN.md` (2026-12-25)

## 3. Pending Tasks

- [x] **P0:** Fix Reserved IaaS cost basis & billing labels in `server/engine.js` (2026-12-25)
- [x] **P0:** Migrate `server/storage.js` to Neon PostgreSQL (`pg` installed, live Neon connection & restart persistence verified 2026-12-25)
- [x] **P1:** Update `server/index.js` to `await` storage calls, add `GET /health` alias, and add global JSON error-handling middleware (2026-12-25)
- [x] **P1:** Align immediate scale-down logic and 1-hour scale-up delay in `server/engine.js` and `HowWeDecidePage.jsx` (2026-12-25)
- [x] **P2:** Add conflict explanation messages when overlapping recommendation flags are checked (2026-12-25)
- [x] **P2:** Fetch `TRAFFIC_TEMPLATES` from `GET /api/rate-card` in `src/api.js` / `AnalyzerPage.jsx` (with local fallback) (2026-12-25)
- [ ] **P2:** Initialize Git repository and push to public GitHub repo
- [ ] **P3:** Expand `README.md` with architecture diagram, sample API payloads, `DATABASE_URL` setup, and live URL
- [ ] **P3 (Optional Bonus):** PDF scenario report export
- [ ] **P3 (Optional Bonus):** AI workload description parser

## 4. Critical Bugs & Priority

- [!] **P0 — Non-stateless storage:** `server/storage.js` writes to local `data/scenarios.json` (data lost on container restart).
- [!] **P0 — Reserved IaaS cost basis:** `engine.js` bills Reserved IaaS on `fixedHours` while On-Demand is billed on `elasticHours`, causing Reserved to appear more expensive on spiky traffic.
- [!] **P1 — Missing `GET /health` alias:** Falls through to `index.html`.
- [!] **P1 — Missing JSON error handler:** Malformed request bodies return HTML instead of JSON.
- [!] **P2 — Scale-down delay comment mismatch:** `engine.js` delays scale-down by 1 hour despite comment saying immediate.

## 5. Testing Status

- [x] `npm run build` production bundle compilation (passed)
- [x] `estimateWorkload()` CLI sanity test with `College ERP` (passed)
- [~] Live HTTP API integration tests (`GET /api/health`, `POST /api/estimate`, CRUD `/api/scenarios`)
- [ ] Frontend end-to-end browser verification
- [ ] Neon PostgreSQL persistence verification
- [ ] Deployed URL verification (post-deploy)

## 6. Database Migration Status

- [x] Current `data/scenarios.json` implementation audited
- [ ] Neon PostgreSQL project created
- [ ] `pg` dependency installed
- [ ] Schema creation & async repository implemented in `server/storage.js`
- [ ] `DATABASE_URL` added to `.env.example` and deployment environment

## 7. Deployment Checklist

- [ ] Public GitHub repository created and pushed
- [ ] Neon PostgreSQL database provisioned (free tier, no credit card)
- [ ] Render Web Service connected to GitHub repo
- [ ] Environment variables configured (`ROLL_NO`, `PROBLEM=2`, `DATABASE_URL`, `NODE_ENV=production`)
- [ ] `GET /api/health` verified with real commit hash on deployed URL
- [ ] Verify accessibility for 7 days post-submission

## 8. Documentation Checklist

- [x] `CONTEXT.md` created
- [x] `IMPLEMENTATION_PLAN.md` created
- [x] Basic `README.md` created
- [ ] `README.md` updated with architecture diagram, live URL, and Neon setup
- [x] `.env.example` created
- [ ] `.env.example` updated with `DATABASE_URL`

## 9. Hackathon Submission Checklist

- [ ] Deployed public URL working
- [ ] `GET /api/health` returns valid `roll_no`, `problem: 2`, `commit`
- [ ] `POST /api/estimate` returns full JSON response
- [ ] Saved scenarios persist across server restarts
- [ ] Two scenarios can be compared side-by-side
- [ ] `README.md` complete with live URL and screenshots

