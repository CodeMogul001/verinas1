# VeriNas

**Web3 intelligence and evidence verification.**

> Know what is happening. Understand what is true.

**Live demo:** https://verinas-eight.vercel.app

> **This is a simulated walkthrough.** No real wallet opens, no funds move, no sources are fetched, no agents run and nothing is published on-chain. Reports shown are demo fixtures marked `UNVERIFIED — DEMO ONLY`.

VeriNas is being built to investigate claims about Web3 projects, such as audits, partnerships, funding and protocol activity. The goal is a report that separates supporting evidence, contradictions and open questions, with a report commitment checkable on X Layer. This repository holds the first-phase foundation.

## Contents

- [What works today](#what-works-today)
- [Walkthrough](#walkthrough)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Target architecture](#target-architecture)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security](#security)
- [Roadmap](#roadmap)

## What works today

| Area | Status |
|---|---|
| Landing page and investigation workbench | Working |
| Simulated wallet connection | Working (simulation) |
| Simulated 0.1 USDT0 payment approval | Working (simulation) |
| Demo report with SHA-256 digest | Working (simulation) |
| FastAPI service with health and public config | Working |
| Database models | Defined, not yet used by any endpoint |
| Wallet sign-in, real payments, agents, smart contracts | Not built |

## Walkthrough

1. Enter an investigation title, project and claim, or generate a random project idea.
2. Choose a type: custom claim, audit verification, partnership, funding or protocol activity.
3. Connect the demo wallet.
4. Select **Request investigation**, then approve or decline the simulated 0.1 USDT0 payment.
5. Review the report preview: assessment, supporting evidence, contradictions and what is still unknown.

### Planned agents

`Scout`, `Verifier`, `Sentinel`, `ChainTrace` and `Synthesis`. Each currently reports `NOT RUN — simulated walkthrough`.

## Tech stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Backend:** FastAPI, Pydantic Settings, SQLAlchemy 2 (async)
- **Services:** PostgreSQL 16 and Redis 7 through Docker Compose
- **Target chain:** X Layer (chain ID 196), USDT0

## Project structure

```
backend/
  app/main.py        API routes
  app/core/          Settings
  app/db/            Database engine and base
  app/models/        SQLAlchemy models
frontend/
  src/app/           Page, workbench and demo API routes
  public/            Logo
docs/architecture.md Planned system design
scripts/dev.mjs      Runs the web app and API together
tests/               Backend demo tests
docker-compose.yml   PostgreSQL and Redis
BUILD_STATUS.md      Progress log
```

## Quick start

### Prerequisites

- Node.js 18.17 or later, and npm
- Python 3.10 or later
- Docker (optional; the walkthrough does not need a database)

### Install

```bash
git clone https://github.com/CodeMogul001/verinas1.git
cd verinas1

cd frontend && npm install && cd ..

python -m venv backend/.venv
source backend/.venv/bin/activate        # PowerShell: backend\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
```

### Run

```bash
node scripts/dev.mjs
```

- Web: http://localhost:3000
- API: http://localhost:8000
- Interactive API docs: http://localhost:8000/docs

Press `Ctrl+C` to stop both.

### Frontend only

The Next.js app includes its own demo API routes, so the walkthrough also runs without Python:

```bash
cd frontend
npm run dev
```

### Optional services for backend development

```bash
cp .env.example .env
docker compose up -d postgres redis
```

## Configuration

The walkthrough needs no configuration. The backend reads `.env` from the repository root.

| Variable | Default | Purpose |
|---|---|---|
| `APP_ENV` | `development` | Environment name |
| `APP_NAME` | `VeriNas API` | API title |
| `API_PREFIX` | `/api/v1` | Route prefix |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `DATABASE_URL` | `postgresql+asyncpg://verinas:verinas@localhost:5432/verinas` | PostgreSQL |
| `REDIS_URL` | `redis://localhost:6379/0` | Redis (reserved) |
| `INVESTIGATION_PRICE_USDT0` | `0.10` | Price returned by the public config route |
| `XLAYER_CHAIN_ID` | `196` | X Layer |
| `XLAYER_RPC_URL` | `https://rpc.xlayer.tech` | Reserved |
| `XLAYER_EXPLORER_URL` | `https://www.okx.com/web3/explorer/xlayer` | Reserved |
| `USDT0_TOKEN_ADDRESS` | `0x779Ded0c9e1022225f8E0630b35a9b54bE713736` | Token address |
| `USDT0_TOKEN_DECIMALS` | `6` | Verify on-chain before real use |
| `PAYMENTS_CONTRACT_ADDRESS` | empty | Reserved |
| `REGISTRY_CONTRACT_ADDRESS` | empty | Reserved |
| `SESSION_SECRET` | placeholder | Reserved; replace before deployment |
| `LLM_API_KEY` | empty | Reserved |

`NEXT_PUBLIC_API_URL` sets the API address for the frontend. Leave it unset to use the built-in Next.js routes. `scripts/dev.mjs` sets it to `http://localhost:8000`.

The demo payment is fixed at 0.1 USDT0 in code, whatever the price setting says. `.env.example` also lists `TREASURY_PRIVATE_KEY`, which no code reads. Leave it empty.

## API reference

### Both FastAPI and Next.js

| Method and path | Purpose |
|---|---|
| `POST /api/v1/demo/wallet/connect` | Return a fictional wallet address |
| `POST /api/v1/demo/payments` | Simulate approving or declining 0.1 USDT0 |
| `POST /api/v1/demo/investigations` | Create a demo report |

### FastAPI only

| Method and path | Purpose |
|---|---|
| `GET /health` | Health check |
| `GET /api/v1/config/public` | Chain, token and price settings |
| `GET /api/v1/demo/investigations/{id}` | Retrieve a demo case |

The Next.js app has its own health check at `GET /api/health`.

Example:

```bash
curl -X POST http://localhost:8000/api/v1/demo/investigations \
  -H "Content-Type: application/json" \
  -d '{"title":"Audit coverage review","project_name":"Example Protocol","claim":"Was the deployed contract audited?","category":"audit"}'
```

FastAPI keeps demo cases in memory, so a restart clears them. The Next.js routes store nothing.

## Data model

| Entity | Holds |
|---|---|
| `Account` | Wallet identity |
| `Investigation` | Claim, project, category and status |
| `Payment` | Reference, amount, transaction and verification state |
| `Evidence` | Source URL, retrieval time, content digest and findings |
| `Report` | Assessment, confidence, content, hash and registry transaction |

There are no migrations yet.

## Target architecture

This is the design, not the current build.

```
Browser (Next.js)
      │
      ▼
FastAPI ───── PostgreSQL, Redis
      ├── Payment verifier ── X Layer / USDT0
      ├── Investigation worker (Scout, Verifier, Sentinel, ChainTrace, Synthesis)
      └── Report publisher ── VeriNas Registry on X Layer
```

Design rules:

- Work is queued only after the server verifies a unique, correctly priced payment.
- Client claims about transactions never authorize paid work.
- Failed paid work must leave a recoverable credit or refund state.
- Secrets stay on the backend.

See [docs/architecture.md](docs/architecture.md).

## Testing

```bash
python -m pytest tests/test_demo_flow.py -q   # from the repository root, with the venv active
cd frontend && npx tsc --noEmit
```

The backend tests check that the demo is labelled as a simulation, that it invents no findings, that the digest matches the report, and that unknown cases return 404.

## Deployment

The demo can run as a Next.js app alone, for example on Vercel with the project root set to `frontend` and `NEXT_PUBLIC_API_URL` unset. The FastAPI service and databases are not needed for it.

## Security

- This build has no authentication or rate limiting. Do not use it for real users' funds or private data.
- Never commit `.env` or private keys, and never put secrets in `NEXT_PUBLIC_` variables.
- Verify X Layer and USDT0 values against official sources before any production use.

## Roadmap

- [ ] Database migrations and persistent investigations
- [ ] Authenticated investigation APIs
- [ ] Five-agent research workflow
- [ ] Payment intents, on-chain verification and recovery
- [ ] Payment and report registry contracts
- [ ] Real wallet connection and payment flow
- [ ] Progress stream, report explorer and publishing

Progress is tracked in [BUILD_STATUS.md](BUILD_STATUS.md).
