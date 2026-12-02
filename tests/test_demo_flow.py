import asyncio
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.main import create_demo_investigation, demo_cases, get_demo_investigation  # noqa: E402
from app.main import DemoInvestigationRequest  # noqa: E402
from fastapi import HTTPException  # noqa: E402


def test_demo_flow_is_explicitly_non_financial_and_has_no_fake_findings():
    request = DemoInvestigationRequest(
        title="Audit coverage walkthrough",
        claim="Was the deployed contract audited?",
        project_name="Example Protocol",
        category="audit",
    )
    record = asyncio.run(create_demo_investigation(request))

    assert record["simulation"] is True
    assert record["status"] == "demo_complete"
    assert record["stages"][1]["status"] == "not_run"  # payment
    assert record["report"]["supporting_evidence"] == []
    assert record["report"]["confidence"] is None
    assert record["report"]["registry_tx_hash"] is None
    assert all("NOT RUN" in result for result in record["report"]["agent_findings"].values())


def test_demo_hash_matches_report_without_hash_fields_and_case_can_be_retrieved():
    request = DemoInvestigationRequest(
        title="Funding claim walkthrough",
        claim="Did Example Protocol raise a funding round?",
        project_name="Example Protocol",
    )
    record = asyncio.run(create_demo_investigation(request))
    report = dict(record["report"])
    digest = report.pop("report_hash")
    report.pop("registry_tx_hash")
    canonical = json.dumps(report, sort_keys=True, separators=(",", ":")).encode()

    assert digest == "0x" + hashlib.sha256(canonical).hexdigest()
    assert asyncio.run(get_demo_investigation(record["id"]))["id"] == record["id"]


def test_unknown_demo_case_is_404():
    try:
        asyncio.run(get_demo_investigation("missing-demo-case"))
    except HTTPException as exc:
        assert exc.status_code == 404
    else:
        raise AssertionError("unknown case should return 404")
