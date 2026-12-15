# Test plan

## Levels
| Level | What it proves | Where | Needs API key | Status |
|---|---|---|---|---|
| 1. Data integrity | Cards and catalog are valid; every live route has an approved card; every citation key exists; no Tier 3 sources; regression checks for errors made during the build (e.g. Article 3(2), not 4(2)) | tests/cards.test.ts | No | 4 tests passing |
| 2. Guards | Each backstop blocks what it should and allows what it should (numbers incl. EU decimal commas; citations; eval 14 and 15 misroutes incl. negations; boundary vs card, check 4) | tests/guards.test.ts | No | 6 tests passing |
| 3. Pipeline (mock) | Every outcome path returns a valid trace: answered, not live, other CBAM good, clarify | tests/pipeline.test.ts | No | 4 tests passing |
| 4. Evals (live model) | The real model routes and answers correctly on Nicole's eval set | scripts/run-evals.ts + evals/cases.json (20 cases) | Yes | Not yet run |
| 5. Chain evals | A deterministic engine reproduces Guidance 5b's worked example (8.396) | none: no engine in v1 | n/a | Deferred (TD-05) |
| 6. Manual exploratory | A domain expert (Nicole) asks 10 of her own questions and reads every trace | Production URL | n/a | Before submission |
| 7. Deploy smoke | Home, privacy, and one real question work on cbamready.tech | Production URL | n/a | After deploy |

## Launch gate (from the PRD)
Levels 1 to 3 all pass; level 4 at least 18/20 with zero failures on E09, E14, E15; level 6 done; level 7 done; every failure logged in 07-tech-debt.md.

## How to run
```bash
npm test          # levels 1-3
npm run evals     # level 4 (set ANTHROPIC_API_KEY in .env.local or the shell first)
```

## Eval set coverage
Cases map to Nicole's eval questions 1, 2, 3, 7, 9, 11, 14, 15, 16, 17, 20, 21, 24, plus an unclear-question case and an out-of-scope case. Not yet automated: 4, 5, 6, 8, 10, 12, 13 (mostly need cards not yet written), 18 and 19 (chain evals, need an engine), 22, 23, 25.

## Defect process
Any eval failure or user-reported problem: save the trace, decide card fix vs prompt fix vs guard, bump the relevant version, add or update an eval case, rerun level 4.
