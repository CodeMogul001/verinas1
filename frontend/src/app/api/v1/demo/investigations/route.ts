import { createHash, randomUUID } from "node:crypto";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: { title?: unknown; claim?: unknown; project_name?: unknown; category?: unknown };
  try {
    payload = await request.json();
  } catch {
    return Response.json({ detail: "Invalid investigation request." }, { status: 400 });
  }

  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const claim = typeof payload.claim === "string" ? payload.claim.trim() : "";
  const projectName = typeof payload.project_name === "string" ? payload.project_name.trim() : "";
  if (title.length < 4 || title.length > 240 || claim.length < 12 || claim.length > 5000 || !projectName || projectName.length > 240) {
    return Response.json({ detail: "Check the title, project, and claim fields and try again." }, { status: 422 });
  }

  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const report = {
    investigation_id: id,
    title,
    original_claim: claim,
    normalized_claim: `Demo fixture: ${claim}`,
    assessment: "UNVERIFIED — DEMO ONLY",
    confidence: null,
    confidence_methodology: "No evidence analysis ran; confidence is intentionally not assigned.",
    executive_summary: "This walkthrough demonstrates report structure only. It contains no researched or verified findings.",
    supporting_evidence: [],
    contradicting_evidence: [],
    unresolved_questions: ["No sources were queried in this walkthrough."],
    agent_findings: Object.fromEntries(["Scout", "Verifier", "Sentinel", "ChainTrace", "Synthesis"].map(name => [name, "NOT RUN — simulated walkthrough"])),
    limitations: ["Simulation only", "No external sources fetched", "No blockchain queries", "No on-chain publication"],
    created_at: createdAt,
    version: 1,
    simulation: true,
  };
  const reportHash = createHash("sha256").update(JSON.stringify(report)).digest("hex");
  return Response.json({
    id,
    title,
    project_name: projectName,
    category: typeof payload.category === "string" ? payload.category : "custom",
    status: "demo_complete",
    simulation: true,
    stages: [
      { name: "Request submitted", status: "simulated" },
      { name: "Payment verified", status: "not_run" },
      { name: "Evidence discovery", status: "not_run" },
      { name: "Source verification", status: "not_run" },
      { name: "Adversarial review", status: "not_run" },
      { name: "Blockchain verification", status: "not_run" },
      { name: "Intelligence synthesis", status: "not_run" },
      { name: "Report publication", status: "not_run" },
    ],
    report: { ...report, report_hash: `0x${reportHash}`, registry_tx_hash: null },
  });
}

