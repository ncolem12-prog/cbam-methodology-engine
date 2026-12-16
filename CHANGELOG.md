# Changelog
Format: version, date, what changed. Rules, prompts, cards and evals carry their own versions (see docs/03-data-model.md).

## 0.1.0 (2026-12-12, unreleased)
- New Next.js app replacing the July 2026 demo (moved to legacy/).
- Rule card 01 (hydrogen, steam reforming) v1.0.0, approved by Nicole Myers 2026-12-12.
- Catalog of routes with status (live, in review, coming, not in v1).
- Pipeline: classify (forced tool call) -> route lookup -> compose from card (forced tool call) -> 3 guards -> trace.
- Trace panel with download; no server-side storage.
- Privacy page.
- Unit and integration tests (11, mock mode); eval runner with 15 cases (deterministic scoring).
- Documentation set in docs/.
- 2026-12-13: other CBAM goods (steel, aluminium, cement, other fertilisers, electricity) get "not covered yet" with an invitation to give feedback (classify prompt 1.1.0). Opt-in feedback form via Formspree (ADR 0006). Privacy page updated. 12 tests, 16 eval cases.
- 2026-12-13 night: card 01 v1.1.0 after Nicole's review of the served card: boiler row back to "likely"; all aliases cut; restored dropped items (linked evals, electricity-produced monitoring row, EPA inventory pointer, Annex II B.8.2 citation for captured CO2, Guidance 3 p. 34 citation for simple goods, data-to-monitor unit/how/source columns); US default kept with "as of December 2026"; chains in both symbol and plain-words form; feedstock chain spelled out; golden case (8.396) removed from the card and kept in evals only; decimal-comma example changed to 56,1. Compose prompt 1.1.0. 13 tests.
- 2026-12-14: check 4, boundary_matches_card: an answer may not call a stream inside when the card says outside (or the reverse), and must state the correct boundary for streams the question mentions. 15 tests.
- 2026-12-14: first live run failed (400: forced tool_choice not supported by the model). lib/llm.ts now uses structured outputs (output_config.format, JSON schema) with a fallback to tool_choice "auto"; still validated with zod, fails closed.
- 2026-12-14: classify prompt 1.2.0 infers steam reforming from strong process signals (reformer furnace, purification off-gas, natural gas feed); clarify answers now show route buttons that re-ask the question with the chosen route. From Nicole's manual test #3 (eval E16b added).
- 2026-12-14 evening (approved by Nicole): ammonia questions with no process named return "ammonia not live yet" (decided in code) instead of a clarifying question; not-live message reworded ("That route (...) is not live yet"); Nicole's manual tests 5, 6, 10 added as evals (20 cases). Rejected by Nicole: answering process-independent questions with an assumed route; questions with no process named still get a clarifying question with route buttons. classify 1.3.0. 16 tests.
- 2026-12-15 (approved by Nicole): "not covered yet" message no longer claims ammonia is covered; now says "Today it covers hydrogen made by steam reforming; ammonia is coming." Found in video rehearsal. 16 tests pass.
- 2026-12-15 evening: bug fix. Long answers were cut off mid-JSON (max_tokens 1500), which showed "Something went wrong" (found in video rehearsal: "Unterminated string in JSON"). max_tokens raised to 4000. 16 tests pass. Answer length (TD) still open.
