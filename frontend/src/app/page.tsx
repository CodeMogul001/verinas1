import Image from "next/image";
import DemoWorkbench from "./workbench";

const principles = [
  { number: "01", title: "Evidence first", detail: "Every finding is tied to a source, timestamp, and retrieval record.", mark: "↗" },
  { number: "02", title: "Independent review", detail: "Claims are checked against alternative explanations and primary sources.", mark: "⌁" },
  { number: "03", title: "Verifiable reports", detail: "Report commitments are designed to be checkable on X Layer.", mark: "◇" },
];

export default function Home() {
  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="VeriNas home"><Image className="brand-logo" src="/verinas-logo.jpg" alt="VeriNas — Verify · Investigate · Trust" width={1536} height={470} priority /></a>
      <nav aria-label="Main navigation"><a href="#overview">Overview</a><a href="#process">Method</a><a href="#investigate">Walkthrough</a></nav>
      <a className="header-link" href="#investigate">Explore the demo <span>↘</span></a>
    </header>

    <section className="hero" id="overview">
      <div className="hero-copy">
        <div className="eyebrow"><span className="pulse" /> WEB3 INTELLIGENCE <span className="eyebrow-divider" /> X LAYER · 196</div>
        <h1>Know what is<br />happening.<br /><em>Understand what<br className="mobile-break" /> is true.</em></h1>
        <p className="lead">Evidence-backed investigations for the claims shaping Web3. Follow the sources, inspect the contradictions, and see what remains unknown.</p>
        <div className="actions"><a className="primary" href="#investigate">Open the product walkthrough <span>↘</span></a><span className="trust-note"><span className="trust-icon">◈</span> Simulation only <i /> No wallet connection</span></div>
        <div className="hero-principle"><span className="principle-rule" /> NO OPINIONS WITHOUT EVIDENCE</div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="visual-top"><span>VERINAS / NETWORK VIEW</span><span>01 — 03</span></div>
        <div className="network-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><svg viewBox="0 0 500 390" preserveAspectRatio="xMidYMid meet"><path className="network-line faint" d="M70 277 165 216 245 265 315 130 415 178M165 216 205 99 315 130 395 75M245 265 285 340 415 178"/><path className="network-line active" d="M70 277 165 216 205 99M165 216 245 265 315 130 415 178"/><circle cx="70" cy="277" r="5"/><circle cx="165" cy="216" r="7"/><circle cx="205" cy="99" r="4"/><circle cx="245" cy="265" r="5"/><circle cx="315" cy="130" r="8"/><circle cx="415" cy="178" r="5"/><circle cx="395" cy="75" r="3"/><circle cx="285" cy="340" r="4"/></svg><div className="node-label label-one"><span /> SOURCE VERIFIED <b>01</b></div><div className="node-label label-two"><span /> CLAIM REVIEW <b>02</b></div><div className="node-label label-three"><span /> OPEN QUESTION <b>03</b></div><div className="visual-center"><span className="center-mark">V</span><span>TRACE THE EVIDENCE</span></div></div>
        <div className="visual-bottom"><span>INDEPENDENT SIGNALS</span><span className="visual-live"><i /> SYSTEM PREVIEW</span></div>
      </div>
      <div className="hero-index"><span>01</span><span className="index-line"/><span>03</span></div>
    </section>

    <section className="principles" id="process" aria-labelledby="principles-title">
      <div className="section-kicker"><span>THE VERINAS METHOD</span><span>01 — 03</span></div>
      <div className="principles-intro"><h2 id="principles-title">Clarity comes<br /><em>from the method.</em></h2><p>Trust is not a tone of voice. It is a process that lets you inspect how a conclusion was reached.</p></div>
      <div className="principles-list">{principles.map((item) => <article className="principle" key={item.number}><span className="principle-number">{item.number}</span><div className="principle-content"><h3>{item.title}</h3><p>{item.detail}</p></div><span className="principle-mark">{item.mark}</span></article>)}</div>
    </section>

    <DemoWorkbench />
    <footer id="reports"><a className="brand footer-brand" href="#overview" aria-label="VeriNas home"><Image className="brand-logo footer-logo" src="/verinas-logo.jpg" alt="VeriNas — Verify · Investigate · Trust" width={1536} height={470} /></a><span>NO OPINIONS WITHOUT EVIDENCE</span><span>Walkthrough data is simulated</span></footer>
  </main>;
}

