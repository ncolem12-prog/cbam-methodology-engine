# Tech-debt register

Every shortcut taken to ship by 15 December 2026. Plan: pay these down after submission, "by the books", so everything is proven before judges test it more deeply. Severity: H = could produce a wrong answer or a security/cost problem; M = slows us down or weakens evidence; L = polish.

| ID | Shortcut | Why we took it | Risk | Sev | Pay back by |
|---|---|---|---|---|---|
| TD-01 | Old portfolio homepage, /work/cbam page, and one-pager still claim a coded eval harness that scores LLM-extracted data | Separate site; out of this repo | Credibility if a reviewer reads both | H | Before submission (fix copy) |
| TD-02 | Guards catch classes of errors, not all wrong answers. Misroute guard is a short regex list. Check 4 (boundary vs card, added 2026-12-14 after Nicole's walkthrough) covers inside/outside for 4 streams using a guard-only keyword list; 'already counted', 'subtracted' and 'may be deducted' streams are not checked by it | Time | A fluent but wrong sentence about a stream check 4 does not cover can pass; keyword matching can block a correct answer | H | Extend check 4 to all streams; measure false blocks in evals |
| TD-03 | Rule cards exist twice: markdown (review copy in Claude Context) and JSON (served). Hand-converted. Review on 2026-12-13 found 10+ conversion changes (one confidence tag inflated, invented aliases, dropped rows and citations); fixed in v1.1.0 | Speed | Drift between what Nicole approved and what is served | H | Make JSON the single source; generate the review view from it |
| TD-04 | Eval set not yet run against the live model; scoring is regex-based | No key in the build environment | Unknown pass rate; regex can pass or fail for the wrong reason | H | Run before submission; review every failure by reading the trace |
| TD-05 | No calculation engine, so chain evals (golden case 8.396, rounding, unit conversion: evals 18, 19) are documented but not executable | v1 does no math by design | None for v1 answers; blocks the platform roadmap | M | v2 engine with unit-typed values |
| TD-06 | No rate limiting or bot protection on /api/ask | Time | Cost abuse up to the spend limit; denial of service | M | Vercel firewall rule or a simple per-IP limit |
| TD-07 | No timeout or retry policy around the two model calls; no streaming | Time | Slow or failed answers on a bad day | M | Add timeouts, one retry, user-facing message |
| TD-08 | No automated secret scanning or CI; tests run by hand | Time | A mistake reaches main | M | GitHub Actions: npm test + secret scan on every push |
| TD-09 | No Content-Security-Policy header | Time | Weaker defence in depth | L | Add CSP |
| TD-10 | Model output not repeatable (no temperature setting, to avoid API incompatibility); model id is a default in code, not pinned per deploy | Avoid a launch-day API error | Same question can route differently; traces record what happened | M | Pin model per release; test whether temperature is accepted; record in trace |
| TD-11 | Mock mode exists in production code | Lets tests run without a key | If the key is missing in production, users get mock answers (clearly labelled) | M | Fail closed in production when the key is missing |
| TD-12 | Only card 01 is live; cards 02 and 03 drafted, ammonia not written; chlor-alkali out | Time; ammonia now prioritised over more hydrogen work | Narrow coverage | M | Ammonia 3.7.2.1 next, then 02/03 after review |
| TD-13 | Accessibility and mobile layout not tested | Time | Some users cannot use it well | L | Keyboard and screen-reader pass; mobile check |
| TD-14 | Licence: public repo, all rights reserved | Patent question open | Conflicts with Mozilla "open by design" if we apply | M | Decide with patent attorney before any Mozilla application |
| TD-15 | Guard 1 checks numbers against the whole card text, so a number can pass because it appears in an unrelated field | Simple and fast | Weak check for small numbers | M | Check numbers against the cited fields only |
| TD-16 | Card 01 has unread sections it points to (Annex II B.4, C, D, F, B.8) and marks them "not yet covered" | Time | Questions there get "not covered" | L | Read and extend card 01 |
| TD-17 | Market sizing not done: iron and steel likely the largest US CBAM exposure | Picked hydrogen/ammonia first | Building for a small market | M | After Dec 15 (my-todo); iron and steel next |
| TD-18 | Feedback uses Formspree's form endpoint from the browser; no spam protection beyond Formspree's own; free-tier submission limits apply [limits not checked] | Nicole already has Formspree; no backend needed | Spam fills the inbox; real feedback dropped at the limit | M | Turn on Formspree spam filtering; check plan limits; move to our own store if volume grows |
| TD-19 | Privacy page has a placeholder contact email (TODO-CONTACT-EMAIL) | Nicole to choose which address | Users cannot request deletion | H | Before deploy (runbook pre-deploy check) |
