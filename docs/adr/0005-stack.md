# ADR 0005: Next.js on Vercel, TypeScript, zod, Anthropic SDK
Status: accepted 2026-12-07 (hosting), 2026-12-12 (stack).
Context: Must be live on cbamready.tech within days, with the API key held server-side, by a solo founder.
Decision: Next.js App Router on Vercel (one repo, server route keeps the key, free tier, custom domain). TypeScript strict and zod for validated data. The official Anthropic SDK.
Alternatives: Streamlit (earlier spec; rejected: weaker control of UI and domain), separate backend (rejected: more moving parts).
Consequences: Vendor coupling to Vercel is low (standard Next.js). Function time limits apply; two model calls per question should fit, see TD-07.
