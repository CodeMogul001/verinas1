from contextlib import asynccontextmanager

import hashlib
import json
import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.core.config import settings
from app.db.session import engine


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield
    await engine.dispose()


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# Intentionally ephemeral and explicitly simulated. Never authorizes paid work.
demo_cases: dict[str, dict] = {}


class DemoInvestigationRequest(BaseModel):
    title: str = Field(min_length=4, max_length=240)
    claim: str = Field(min_length=12, max_length=5000)
    project_name: str = Field(min_length=1, max_length=240)
    category: str = Field(default="custom")


class DemoPaymentApproval(BaseModel):
    approved: bool
    amount: str = Field(default="0.1")
    currency: str = Field(default="USDT0")


@app.post(f"{settings.api_prefix}/demo/wallet/connect", tags=["demo"])
async def connect_demo_wallet() -> dict:
    """Return a clearly fictional demo wallet. This never contacts a wallet provider."""
    return {
        "connected": True,
        "simulation": True,
        "wallet_address": "0x" + hashlib.sha256(b"verinas-demo-wallet").hexdigest()[:40],
        "message": "Simulated wallet connected. No wallet provider was contacted.",
    }


@app.post(f"{settings.api_prefix}/demo/payments", tags=["demo"])
async def approve_demo_payment(payload: DemoPaymentApproval) -> dict:
    """Simulate approval of the demo price; never transfers tokens or calls a chain."""
    if payload.currency != "USDT0" or payload.amount != "0.1":
        raise HTTPException(status_code=400, detail="Demo payment is fixed at 0.1 USDT0.")
    return {
        "status": "simulated_approved" if payload.approved else "simulated_rejected",
        "approved": payload.approved,
        "amount": "0.1",
        "currency": "USDT0",
        "simulation": True,
        "transaction_hash": None,
        "message": "Demo approval recorded. No USDT0 was transferred and no blockchain transaction occurred." if payload.approved else "Demo payment declined. No funds were transferred.",
    }


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "verinas-api"}


@app.get(f"{settings.api_prefix}/config/public", tags=["configuration"])
async def public_config() -> dict[str, int | str]:
    """Return non-secret chain and price configuration for the frontend."""
    return {
        "chain_id": settings.xlayer_chain_id,
        "token_address": settings.usdt0_token_address,
        "token_decimals": settings.usdt0_token_decimals,
        "price_usdt0": str(settings.investigation_price_usdt0),
    }


@app.post(f"{settings.api_prefix}/demo/investigations", tags=["demo"])
async def create_demo_investigation(payload: DemoInvestigationRequest) -> dict:
    """Create a UI walkthrough fixture. No payment, agents, or chain calls occur."""
    investigation_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    report = {
        "investigation_id": investigation_id,
        "title": payload.title,
        "original_claim": payload.claim,
        "normalized_claim": "Demo fixture: " + payload.claim,
        "assessment": "UNVERIFIED — DEMO ONLY",
        "confidence": None,
        "confidence_methodology": "No evidence analysis ran; confidence is intentionally not assigned.",
        "executive_summary": "This walkthrough demonstrates report structure only. It contains no researched or verified findings.",
        "supporting_evidence": [],
        "contradicting_evidence": [],
        "unresolved_questions": ["Run a paid, live investigation to collect and assess sources."],
        "agent_findings": {name: "NOT RUN — simulated walkthrough" for name in ["Scout", "Verifier", "Sentinel", "ChainTrace", "Synthesis"]},
        "limitations": ["Simulation only", "No external sources fetched", "No blockchain queries", "No on-chain publication"],
        "created_at": created_at,
        "version": 1,
        "simulation": True,
    }
    canonical = json.dumps(report, sort_keys=True, separators=(",", ":")).encode()
    report["report_hash"] = "0x" + hashlib.sha256(canonical).hexdigest()
    report["registry_tx_hash"] = None
    record = {
        "id": investigation_id,
        "title": payload.title,
        "project_name": payload.project_name,
        "category": payload.category,
        "status": "demo_complete",
        "simulation": True,
        "stages": [
            {"name": "Request submitted", "status": "simulated"},
            {"name": "Payment verified", "status": "not_run"},
            {"name": "Evidence discovery", "status": "not_run"},
            {"name": "Source verification", "status": "not_run"},
            {"name": "Adversarial review", "status": "not_run"},
            {"name": "Blockchain verification", "status": "not_run"},
            {"name": "Intelligence synthesis", "status": "not_run"},
            {"name": "Report publication", "status": "not_run"},
        ],
        "report": report,
    }
    demo_cases[investigation_id] = record
    return record


@app.get(f"{settings.api_prefix}/demo/investigations/{{investigation_id}}", tags=["demo"])
async def get_demo_investigation(investigation_id: str) -> dict:
    record = demo_cases.get(investigation_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Demo case not found; demo cases are ephemeral.")
    return record

