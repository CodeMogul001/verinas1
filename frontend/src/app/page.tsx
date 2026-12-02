import DemoWorkbench from "./workbench";

export default function Home() {
  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="VeriNas home"><span className="mark">V</span><span>VERINAS</span></a>
      <nav aria-label="Main navigation"><a className="active" href="#overview">Overview</a><a href="#process">How it works</a><a href="#reports">Reports</a></nav>
      <span className="network-chip">DEMO ENVIRONMENT</span>
    </header>
    <section className="hero" id="overview">
      <div className="eyebrow"><span className="pulse" /> WEB3 INTELLIGENCE NETWORK <span className="chain">X LAYER · 196</span></div>
      <h1>Know what is happening.<br /><em>Understand what is true.</em></h1>
      <p className="lead">Evidence-backed investigations for the claims shaping Web3. See the sources, the contradictions, and what remains unknown.</p>
      <div className="actions"><a className="primary" href="#investigate">Try the product walkthrough <span>↓</span></a><span className="secondary">Simulation only · no payment or chain activity</span></div>
      <div className="hero-note"><span className="line" /> NO OPINIONS WITHOUT EVIDENCE <span className="line" /></div>
    </section>
    <section className="signals" id="process" aria-label="VeriNas principles">
      <article className="signal"><div className="signal-index">01 / PRINCIPLE</div><h2>Evidence first</h2><p>Every real finding will tie back to a source, timestamp, and retrieval record.</p></article>
      <article className="signal"><div className="signal-index">02 / PRINCIPLE</div><h2>Independent review</h2><p>Specialized investigators will check sources, claims, and chain data.</p></article>
      <article className="signal"><div className="signal-index">03 / PRINCIPLE</div><h2>Verifiable reports</h2><p>Published report commitments will be checkable on X Layer.</p></article>
    </section>
    <DemoWorkbench />
    <footer id="reports"><span>VERINAS / EVIDENCE OVER NOISE</span><span>Walkthrough data is simulated</span></footer>
  </main>;
}
