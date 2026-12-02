"use client";

import { FormEvent, useState } from "react";

type DemoRecord = {
  id: string;
  status: string;
  simulation: boolean;
  stages: { name: string; status: string }[];
  report: {
    title: string;
    original_claim: string;
    assessment: string;
    confidence: number | null;
    confidence_methodology: string;
    executive_summary: string;
    supporting_evidence: unknown[];
    contradicting_evidence: unknown[];
    unresolved_questions: string[];
    agent_findings: Record<string, string>;
    limitations: string[];
    created_at: string;
    report_hash: string;
    registry_tx_hash: string | null;
  };
};

const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function DemoWorkbench() {
  const [record, setRecord] = useState<DemoRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setRecord(null);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${api}/api/v1/demo/investigations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: data.get("title"), claim: data.get("claim"), project_name: data.get("project"), category: data.get("category") })
      });
      if (!response.ok) throw new Error(`API returned ${response.status}. Start the FastAPI service and try again.`);
      setRecord(await response.json());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not reach the local API.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="workbench" id="investigate">
    <div className="workbench-head"><div><div className="eyebrow">INTERACTIVE WALKTHROUGH</div><h2>Investigate a claim</h2><p>See the request and report experience. This demo does not charge a wallet or run real research.</p></div><span className="demo-badge">SIMULATED</span></div>
    <form className="investigation-form" onSubmit={submit}>
      <label>Investigation title<input name="title" required minLength={4} maxLength={240} placeholder="e.g. Audit coverage check" /></label>
      <label>Project name<input name="project" required placeholder="Project or protocol" /></label>
      <label className="wide">Claim or question<textarea name="claim" required minLength={12} maxLength={5000} rows={4} placeholder="What would you like VeriNas to investigate?" /></label>
      <label>Category<select name="category"><option value="custom">Custom claim</option><option value="audit">Audit verification</option><option value="partnership">Partnership</option><option value="funding">Funding</option><option value="activity">Protocol activity</option></select></label>
      <div className="form-end"><span>Live paid investigations are not enabled.</span><button className="primary" disabled={busy}>{busy ? "Preparing demo…" : "Run simulated walkthrough"} <span>↗</span></button></div>
    </form>
    {error && <p className="error" role="alert">{error}</p>}
    {record && <div className="demo-report" aria-live="polite">
      <div className="report-head"><div><div className="eyebrow">DEMO REPORT · {record.id.slice(0, 8)}</div><h3>{record.report.title}</h3></div><span className="demo-badge">NO FINDINGS GENERATED</span></div>
      <p className="claim"><b>Submitted claim</b><br />{record.report.original_claim}</p>
      <div className="assessment"><span>{record.report.assessment}</span><small>Confidence not assigned · {record.report.confidence_methodology}</small></div>
      <p>{record.report.executive_summary}</p>
      <h4>Workflow status</h4><ol className="stage-list">{record.stages.map((stage) => <li key={stage.name}><span className={stage.status === "simulated" ? "stage-dot done" : "stage-dot"} />{stage.name}<small>{stage.status.replaceAll("_", " ")}</small></li>)}</ol>
      <h4>Agent findings</h4><div className="agent-list">{Object.entries(record.report.agent_findings).map(([name, state]) => <div key={name}><b>{name}</b><span>{state}</span></div>)}</div>
      <h4>Limitations</h4><ul className="limitations">{record.report.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
      <div className="hash"><b>Local demo report digest (SHA-256)</b><code>{record.report.report_hash}</code><small>This digest is not registered on-chain. The report is held in memory and may disappear when the API restarts.</small></div>
    </div>}
  </section>;
}
