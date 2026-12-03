"use client";

import { FormEvent, useEffect, useState } from "react";

type DemoRecord = {
  id: string; status: string; simulation: boolean; stages: { name: string; status: string }[];
  report: {
    title: string; original_claim: string; assessment: string; confidence: number | null;
    confidence_methodology: string; executive_summary: string; supporting_evidence: unknown[];
    contradicting_evidence: unknown[]; unresolved_questions: string[];
    agent_findings: Record<string, string>; limitations: string[]; created_at: string;
    report_hash: string; registry_tx_hash: string | null;
  };
};

const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
type ApiStatus = "checking" | "online" | "offline";

export default function DemoWorkbench() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");
  const [record, setRecord] = useState<DemoRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function checkApi() {
      try {
        const response = await fetch(`${api}/health`, { cache: "no-store" });
        if (!response.ok) throw new Error("API is unavailable");
        const health: { status?: string } = await response.json();
        if (health.status !== "ok") throw new Error("API is unavailable");
        if (active) setApiStatus("online");
      } catch {
        if (active) setApiStatus("offline");
      }
    }
    void checkApi();
    const timer = window.setInterval(checkApi, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setRecord(null);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${api}/api/v1/demo/investigations`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: data.get("title"), claim: data.get("claim"), project_name: data.get("project"), category: data.get("category") })
      });
      if (!response.ok) throw new Error(`The API returned ${response.status}. Try again in a moment.`);
      setRecord(await response.json()); setApiStatus("online");
    } catch (reason) {
      setApiStatus("offline"); setError(reason instanceof Error ? reason.message : "Could not reach the VeriNas API.");
    } finally { setBusy(false); }
  }

  return <section className="workbench" id="investigate" aria-labelledby="workbench-title">
    <div className="workbench-heading">
      <div><div className="eyebrow"><span className="section-tick"/> PRODUCT PREVIEW <span className="eyebrow-divider"/> 02 — INVESTIGATE</div><h2 id="workbench-title">Investigate a claim<span>.</span></h2><p>Submit a question and explore the shape of an evidence-backed report.</p></div>
      <div className="workbench-status"><span className={`api-status ${apiStatus}`} role="status" aria-live="polite"><span className="api-status-dot" />{apiStatus === "checking" ? "API checking" : `API ${apiStatus}`}</span><span className="demo-badge"><span className="badge-square"/> SIMULATED</span></div>
    </div>

    <div className="workbench-grid">
      <form className="investigation-form" onSubmit={submit}>
        <div className="form-intro"><span className="form-step">01</span><div><b>Define the investigation</b><small>Start with a clear, specific claim.</small></div></div>
        <label>INVESTIGATION TITLE<input name="title" required minLength={4} maxLength={240} placeholder="e.g. Audit coverage review" /></label>
        <label>PROJECT OR PROTOCOL<input name="project" required placeholder="Name the Web3 project" /></label>
        <label className="wide">CLAIM OR QUESTION<textarea name="claim" required minLength={12} maxLength={5000} rows={5} placeholder="What should VeriNas investigate? Include the claim and any context that could help narrow the search." /></label>
        <label className="wide">INVESTIGATION TYPE<select name="category"><option value="custom">Custom claim</option><option value="audit">Audit verification</option><option value="partnership">Partnership</option><option value="funding">Funding</option><option value="activity">Protocol activity</option></select><span className="select-caret">⌄</span></label>
        <div className="form-submit"><div className="form-status"><span className={`mini-status ${apiStatus}`} />{apiStatus === "online" ? "API connection ready" : apiStatus === "checking" ? "Checking connection…" : "Waiting for API connection"}<small>Demo request · no wallet or payment</small></div><button className="primary" disabled={busy || apiStatus !== "online"}>{busy ? <><span className="button-spinner"/> Preparing report…</> : <>Generate preview <span>↗</span></>}</button></div>
        {error && <p className="error" role="alert">{error}</p>}
      </form>

      <aside className="preview-panel" aria-label="Report preview">
        <div className="preview-top"><span>02 / REPORT PREVIEW</span><span className="preview-lock">◈ PRIVATE DEMO</span></div>
        {record ? <div className="preview-content" aria-live="polite">
          <div className="preview-report-id">DEMO REPORT · {record.id.slice(0, 8)}</div><h3>{record.report.title}</h3>
          <div className="assessment"><span className="assessment-indicator"/>{record.report.assessment}<small>{record.report.confidence_methodology}</small></div>
          <p className="preview-summary">{record.report.executive_summary}</p>
          <div className="report-sections">
            <ReportSection number="01" title="Supporting evidence" kind="evidence" count={record.report.supporting_evidence.length} empty="No sources were fetched in this simulated walkthrough." />
            <ReportSection number="02" title="Contradictions" kind="inference" count={record.report.contradicting_evidence.length} empty="No evidence was evaluated; no contradictions can be reported." />
            <ReportSection number="03" title="Still unknown" kind="unknown" count={record.report.unresolved_questions.length} empty={record.report.unresolved_questions.join(" ")} />
          </div>
          <div className="preview-foot"><span>SIMULATION ONLY</span><span>NO ON-CHAIN RECORD</span></div>
        </div> : <div className="preview-empty">
          <div className="preview-mark"><span>V</span><i/><i/><i/></div><span className="preview-empty-kicker">YOUR REPORT PREVIEW</span>
          <h3>Evidence, made<br/>inspectable.</h3><p>A report preview will appear here with distinct sections for sourced evidence, contradictions, and unanswered questions.</p>
          <div className="preview-legend"><span><i className="legend-evidence"/> EVIDENCE</span><span><i className="legend-inference"/> INFERENCE</span><span><i className="legend-unknown"/> OPEN QUESTION</span></div>
        </div>}
      </aside>
    </div>
    <div className="workbench-disclaimer"><span>ⓘ</span><p>This walkthrough returns fixture data only. It does not browse sources, verify claims, charge a wallet, or publish reports on X Layer.</p><a href="#process">How VeriNas works ↗</a></div>
  </section>;
}

function ReportSection({ number, title, kind, count, empty }: { number: string; title: string; kind: "evidence" | "inference" | "unknown"; count: number; empty: string }) {
  return <section className={`report-section ${kind}`}><div className="report-section-head"><span className="section-marker">{number}</span><b>{title}</b><span className="section-count">{count.toString().padStart(2, "0")}</span></div><p>{empty}</p></section>;
}

