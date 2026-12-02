# Initial architecture

```text
Browser (Next.js / wagmi)
        │ HTTPS / JSON
        ▼
FastAPI API ───── PostgreSQL (investigations, evidence, payments, reports)
        │          Redis (queue, cache, rate limits)
        ├── payment verifier ── X Layer RPC / USDT0
        ├── investigation worker (Scout, Verifier, Sentinel, ChainTrace, Synthesis)
        └── report publisher ── VeriNas Registry on X Layer
```

The API is the authorization boundary. An investigation worker must only receive a queued job after a server-side verifier has confirmed a unique, correctly priced USDT0 transfer to the authorized payment contract on the configured chain. Client transaction claims are never sufficient authorization.

Payment, investigation execution, and report publication are separate state transitions. Payment receipts and financial state changes need durable audit records and idempotency. Failed work must result in a recoverable credit/refund state. Reports should be canonicalized before hashing; the registry stores a commitment, while the report and evidence remain available through the application.

The frontend can be deployed independently. LLM keys, database credentials, treasury keys, and session secrets remain backend-only. The initial `.env.example` contains the requested X Layer values as configurable defaults; verify token/network details with current official sources before production use.

## Initial data entities

- Account: wallet identity and authentication metadata.
- Investigation: original request and workflow status.
- Payment: unique payment reference, amount, transaction identity, and verification state.
- Evidence: source URL, retrieval timestamp, content digest, and structured relevance metadata.
- Report: versioned structured findings, canonical hash, and registry transaction reference.
