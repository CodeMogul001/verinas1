# VeriNas

VeriNas is a Web3 intelligence and evidence verification platform. This repository is the initial monorepo foundation for its frontend, API, data services, and later smart contracts.

## Project structure

- `frontend/`: Next.js App Router interface with a research-terminal shell and simulated walkthrough.
- `backend/`: FastAPI service, environment-based settings, SQLAlchemy models, and database session setup.
- `docker-compose.yml`: PostgreSQL and Redis services for local development.
- `docs/`: initial architecture and system boundaries.

## Local development

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Start data services with `docker compose up -d postgres redis`.
3. From `backend/`, create and activate a Python virtual environment, install `requirements.txt`, then run `uvicorn app.main:app --reload`.
4. From `frontend/`, run `npm install` and `npm run dev`.
5. Open `http://localhost:3000` and use the clearly labeled simulated walkthrough.

The walkthrough stores cases in process memory. It does not accept payment, fetch evidence, run agents, or publish anything on-chain. Live investigations remain disabled until payment verification and the research workflow are implemented. See [BUILD_STATUS.md](BUILD_STATUS.md) and [docs/architecture.md](docs/architecture.md).
