# CBAM Ready (cbamready.tech)

Ask how the EU Carbon Border Adjustment Mechanism (CBAM) counts embedded emissions for hydrogen and ammonia. Answers come only from approved rule cards built from Commission Implementing Regulation (EU) 2025/2547 and Commission guidance. Every answer is cited, and a trace panel shows how it was built: what you asked, which route it was sent to and why, which rule card was used, which automatic checks ran, and every version involved.

**What it is not:** a calculator, legal advice, or a compliance platform. The AI does no math.

## Status (v0.1.0, December 2026)
| Route | Section of 2025/2547 | Status |
|---|---|---|
| Hydrogen: steam reforming / partial oxidation | Annex I 3.6.2.1 | Live |
| Hydrogen: steam cracking | Annex I 3.6.2.2 | Card in review |
| Hydrogen: water electrolysis | Annex I 3.1 + 3.6.1 | Card in review |
| Ammonia: Haber-Bosch (reforming / gasification) | Annex I 3.7.2.1 / 3.7.2.2 | Coming |
| Hydrogen: chlor-alkali electrolysis | Annex I 3.1 + 3.6.1 | Not in v1 |

## How it works (one paragraph)
The model is called twice per question: once to classify the question into a known route (it cannot invent a route; it picks from a fixed list), and once to write a short answer using only the approved rule card for that route, with a citation for every claim. Four automatic checks run in code on every answer: every number must appear in the card, every citation must point to a real card field, known wrong equation pairings are blocked, and what the answer says is inside or outside the boundary must match the card. If any check fails, the answer is not shown. Nothing is stored server-side. Details: [docs/02-architecture.md](docs/02-architecture.md).

## Run it locally
```bash
npm install
cp .env.example .env.local   # then put your key in .env.local (never commit it)
npm run dev                  # http://localhost:3000 (without a key it runs in labelled MOCK mode)
npm test                     # unit + integration tests (no key needed)
npm run evals                # eval set against the live model (needs the key)
```

## Documentation
Start at [docs/README.md](docs/README.md): PRD, architecture and decision records, data model, test plan, runbook, security and privacy, and the tech-debt register (every shortcut taken for the December 15 deadline).

## Earlier work
The July 2026 keyword-routing demo and its eval spec were built on the transitional rules (Regulation (EU) 2023/1773), which no longer apply to goods imported from 2026. They are kept in [legacy/](legacy/) for history only.

© 2026 NM Systems LLC (Foundry AI Ops). All rights reserved. Not legal advice.
