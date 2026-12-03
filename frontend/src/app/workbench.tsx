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

const configuredApi = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const pointsToLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApi);
const api = process.env.NODE_ENV === "production" && pointsToLocalhost ? "" : configuredApi;
const healthUrl = api ? `${api}/health` : "/api/health";
type ApiStatus = "checking" | "online" | "offline";
type InvestigationInput = { title: string; project: string; claim: string; category: string };
const ideas: InvestigationInput[] = [
  { title: "Bridge security review", project: "Across Protocol", claim: "What independent security audits and post-audit changes are publicly documented for Across Protocol?", category: "audit" },
  { title: "Governance activity check", project: "Aave", claim: "How active has Aave governance been recently, and what evidence supports the latest major protocol decisions?", category: "activity" },
  { title: "Partnership verification", project: "Optimism", claim: "Which recent ecosystem partnerships have been confirmed by both Optimism and the named counterparties?", category: "partnership" },
  { title: "Funding announcement review", project: "Celestia", claim: "What primary sources verify the public funding and token allocation announcements associated with Celestia?", category: "funding" },
  { title: "Protocol activity review", project: "Uniswap", claim: "What do public on-chain metrics show about recent Uniswap protocol activity, and what limitations affect that comparison?", category: "activity" },
];

export default function DemoWorkbench() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");
  const [record, setRecord] = useState<DemoRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wallet, setWallet] = useState("");
  const [walletBusy, setWalletBusy] = useState(false);
  const [pendingInput, setPendingInput] = useState<InvestigationInput | null>(null);
  const [paymentState, setPaymentState] = useState<"idle" | "approving" | "declined">("idle");
  const [fields, setFields] = useState<InvestigationInput>({ title: "", project: "", claim: "", category: "custom" });

  useEffect(() => {
    let active = true;
    async function checkApi() {
      try {
        const response = await fetch(healthUrl, { cache: "no-store" });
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setRecord(null);
    const data = new FormData(event.currentTarget);
    const input = { title: String(data.get("title") ?? ""), project: String(data.get("project") ?? ""), claim: String(data.get("claim") ?? ""), category: String(data.get("category") ?? "custom") };
    if (!wallet) { setError("Connect the simulated demo wallet before continuing."); return; }
    setPendingInput(input); setPaymentState("idle");
  }

  function generateIdea() {
    const current = ideas[Math.floor(Math.random() * ideas.length)];
    setFields({ ...current }); setPendingInput(null); setError(""); setRecord(null);
  }

  async function connectDemoWallet() {
    setWalletBusy(true); setError("");
    try {
      const response = await fetch(`${api}/api/v1/demo/wallet/connect`, { method: "POST" });
      if (!response.ok) throw new Error(`The API returned ${response.status}.`);
      const result: { wallet_address: string; simulation: boolean } = await response.json();
      if (!result.simulation) throw new Error("The API did not confirm a simulated wallet.");
      setWallet(result.wallet_address); setApiStatus("online");
    } catch (reason) {
      setApiStatus("offline"); setError(reason instanceof Error ? reason.message : "Could not connect the demo wallet.");
    } finally { setWalletBusy(false); }
  }

  async function approveAndInvestigate(approved: boolean) {
    if (!pendingInput) return;
    setBusy(true); setError("");
    try {
      const payment = await fetch(`${api}/api/v1/demo/payments`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved, amount: "0.1", currency: "USDT0" })
      });
      if (!payment.ok) throw new Error(`Payment simulation returned ${payment.status}.`);
      const result: { approved: boolean; simulation: boolean } = await payment.json();
      if (!result.simulation || !result.approved) { setPaymentState("declined"); setPendingInput(null); return; }
      setPaymentState("approving");
      const response = await fetch(`${api}/api/v1/demo/investigations`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: pendingInput.title, claim: pendingInput.claim, project_name: pendingInput.project, category: pendingInput.category })
      });
      if (!response.ok) throw new Error(`The API returned ${response.status}. Try again in a moment.`);
      setRecord(await response.json()); setApiStatus("online");
    } catch (reason) {
      setApiStatus("offline"); setError(reason instanceof Error ? reason.message : "Could not reach the VeriNas API.");
    } finally { setBusy(false); setPendingInput(null); }
  }

  return <section className="workbench" id="investigate" aria-labelledby="workbench-title">
    <div className="workbench-heading">
      <div><div className="eyebrow"><span className="section-tick"/> PRODUCT PREVIEW <span className="eyebrow-divider"/> 02 — INVESTIGATE</div><h2 id="workbench-title">Investigate a claim<span>.</span></h2><p>Submit a question and explore the shape of an evidence-backed report.</p></div>
      <div className="workbench-status"><span className={`api-status ${apiStatus}`} role="status" aria-live="polite"><span className="api-status-dot" />{apiStatus === "checking" ? "API checking" : `API ${apiStatus}`}</span><span className="demo-badge"><span className="badge-square"/> SIMULATED</span></div>
    </div>

    <div className="workbench-grid">
      <form className="investigation-form" onSubmit={submit}>
        <div className="form-intro"><span className="form-step">01</span><div><b>Define the investigation</b><small>Start with a clear, specific claim.</small></div></div>
        <button className="idea-button" type="button" onClick={generateIdea}>✦ Generate a random project idea</button>
        <label>INVESTIGATION TITLE<input name="title" value={fields.title} onChange={e => setFields({ ...fields, title: e.target.value })} required minLength={4} maxLength={240} placeholder="e.g. Audit coverage review" /></label>
        <label>PROJECT OR PROTOCOL<input name="project" value={fields.project} onChange={e => setFields({ ...fields, project: e.target.value })} required placeholder="Name the Web3 project" /></label>
        <label className="wide">CLAIM OR QUESTION<textarea name="claim" value={fields.claim} onChange={e => setFields({ ...fields, claim: e.target.value })} required minLength={12} maxLength={5000} rows={5} placeholder="What should VeriNas investigate? Include the claim and any context that could help narrow the search." /></label>
        <label className="wide">INVESTIGATION TYPE<select name="category" value={fields.category} onChange={e => setFields({ ...fields, category: e.target.value })}><option value="custom">Custom claim</option><option value="audit">Audit verification</option><option value="partnership">Partnership</option><option value="funding">Funding</option><option value="activity">Protocol activity</option></select><span className="select-caret">⌄</span></label>
        <div className="wallet-simulation"><div><b>Wallet</b><small>{wallet ? `${wallet.slice(0, 8)}…${wallet.slice(-6)} · demo wallet` : "Connect a demo wallet to continue."}</small></div><button type="button" className="secondary" onClick={connectDemoWallet} disabled={walletBusy || apiStatus !== "online"}>{walletBusy ? "Connecting…" : wallet ? "Wallet connected" : "Connect wallet"}</button></div>
        {pendingInput && <div className="payment-approval" role="group" aria-label="Payment approval"><div className="payment-kicker">PAYMENT APPROVAL</div><b>Approve a $0.10 USDT0 deduction?</b><p>Demo flow only: this approval does not open a real wallet or transfer funds.</p><div className="payment-actions"><button type="button" className="secondary" disabled={busy} onClick={() => { setPendingInput(null); setPaymentState("declined"); }}>Decline</button><button type="button" className="primary" disabled={busy} onClick={() => void approveAndInvestigate(true)}>{busy ? "Processing…" : "Approve $0.10 USDT0"}</button></div></div>}
        {paymentState === "declined" && <p className="payment-declined" role="status">Demo payment declined. No funds were transferred.</p>}
        <div className="form-submit"><div className="form-status"><span className={`mini-status ${apiStatus}`} />{apiStatus === "online" ? "API connection ready" : apiStatus === "checking" ? "Checking connection…" : "Waiting for API connection"}<small>Wallet approval required</small></div><button className="primary" disabled={busy || apiStatus !== "online" || !wallet || !!pendingInput}>{busy ? <><span className="button-spinner"/> Preparing report…</> : <>Request investigation <span>↗</span></>}</button></div>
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
    <div className="workbench-disclaimer"><span>ⓘ</span><p>Demo flow: wallet and payment approval are simulated. No real wallet opens and no funds or blockchain transactions are used.</p><a href="#process">How VeriNas works ↗</a></div>
  </section>;
}

function ReportSection({ number, title, kind, count, empty }: { number: string; title: string; kind: "evidence" | "inference" | "unknown"; count: number; empty: string }) {
  return <section className={`report-section ${kind}`}><div className="report-section-head"><span className="section-marker">{number}</span><b>{title}</b><span className="section-count">{count.toString().padStart(2, "0")}</span></div><p>{empty}</p></section>;
}

