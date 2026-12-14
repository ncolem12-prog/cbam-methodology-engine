# Security and privacy

## Secrets
- One secret: `ANTHROPIC_API_KEY`. Lives in Vercel environment variables and, optionally, a local `.env.local` (git-ignored). Never in the repo, chat, screenshots, or the browser.
- The key belongs to the Anthropic workspace `cbam-tool`, which has a spend limit. That limit is the cost ceiling if the site is abused.
- The SDK reads the key server-side only (`lib/llm.ts`); browser use of the SDK is disabled by default.

## Data handling
- Input: the question text (max 2,000 characters). Sent to Anthropic's API for the two model calls.
- Storage: none on our side (ADR 0004). The trace goes back to the user's browser only. Opt-in feedback (question, answer, trace, comment, optional email) is stored by Formspree only when the user ticks consent and presses Send (ADR 0006).
- Third parties: Vercel (hosting, may log requests), Anthropic (model provider, under its API terms), and Formspree (opt-in feedback only). Stated on /privacy.
- Users are warned on the page not to enter confidential plant data.

## Threats and mitigations
| Threat | Mitigation in v1 | Gap |
|---|---|---|
| Key leak via repo | .gitignore for .env*, secrets check in runbook step 0 | No automated secret scanning (TD-08) |
| Cost abuse (scripted requests) | Workspace spend limit; input length cap | No rate limiting (TD-06) |
| Prompt injection in the question ("ignore the card and...") | Model can only pick routes from an enum; answer must cite real card fields; numbers guard; answer hidden if any guard fails | Model could still write misleading prose that passes guards (TD-02) |
| Wrong legal answer presented as fact | Only approved cards; citations with pages; "not legal advice"; not-covered list | Cards are human-checked, not independently reviewed (TD-03) |
| Clickjacking, MIME sniffing | X-Frame-Options DENY, nosniff, referrer policy (next.config.mjs) | No Content-Security-Policy yet (TD-09) |
| Overclaiming (marketing) | Public wording "traceable", not "auditable" | Old homepage and one-pager still claim a harness (TD-01) |
