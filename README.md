# VeriNas

VeriNas is a Web3 intelligence and evidence verification platform. This repository is a monorepo foundation for its frontend, API, data services, and later smart contracts.

## Current foundation

- `frontend/`: Next.js App Router with a dark research-terminal landing shell.
- `backend/`: FastAPI service, environment-based settings, SQLAlchemy models, and database session setup.
- `docker-compose.yml`: PostgreSQL and Redis for local development.
- `.env.example`: local configuration template. Never put secrets in frontend variables.

## Run the frontend and API together

1. Install the frontend dependencies with `cd frontend && npm install`.
2. Create a backend environment with `python -m venv backend/.venv`, activate it (`backend/.venv/Scripts/Activate.ps1` in PowerShell), and install dependencies with `python -m pip install -r backend/requirements.txt`.
3. Run both services from the repository root with `node scripts/dev.mjs`.
4. Open `http://localhost:3000` and use the clearly labeled simulated walkthrough.

The launcher starts the frontend at `http://localhost:3000` and the API at `http://localhost:8000`; it connects the walkthrough to the API and stops both services when you press Ctrl+C. PostgreSQL and Redis are not required for the simulated walkthrough. To start them for backend development, copy `.env.example` to `.env` and run `docker compose up -d postgres redis`.

The walkthrough stores cases in process memory, so restarting the API clears them. It does not accept payment, fetch evidence, run agents, or publish anything on-chain. Live investigations remain disabled until payment verification and the research workflow are implemented.

See [BUILD_STATUS.md](BUILD_STATUS.md) for implementation status and [docs/architecture.md](docs/architecture.md) for the initial system boundaries.

