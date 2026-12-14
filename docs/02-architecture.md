# Architecture

## Shape
```
Browser (app/page.tsx)
  └─ POST /api/ask {question}            app/api/ask/route.ts   (input validation, 2,000 char cap)
       └─ ask()                          lib/pipeline.ts
            1. classify(question)        lib/llm.ts   MODEL CALL #1 (forced tool, route enum from catalog)
            2. findRoute(route_id)       lib/cards.ts deterministic
               - out_of_scope / other CBAM good / unclear / not live -> fixed message, no model answer
            3. compose(question, card)   lib/llm.ts   MODEL CALL #2 (forced tool, card JSON is the only source)
            4. runGuards(...)            lib/guards.ts deterministic: numbers, citations, known misroutes, boundary vs card
            5. Trace.parse(...)          lib/schema.ts every response validated before it leaves the server
  <- { trace, citations }  shown as answer + Sources table + "How this answer was built" panel
```

## Rules the code follows (do not break without an ADR)
1. **Compliance math never lives in the model.** v1 has no calculation engine at all; the model explains the method only. (ADR 0001)
2. **The model chooses, the code decides.** The model picks a route from a fixed list and drafts text. Whether a route is live, which card is used, and whether an answer is shown are decided in code. (ADR 0001)
3. **Only approved cards are served.** Cards are static JSON imported at build time and validated with zod; the app refuses to build if a live route's card is missing, not approved, or cites a source key that does not exist. (ADR 0002)
4. **Every response carries a trace.** Same schema for the UI panel and for eval results, so a real failure can be replayed as an eval. (ADR 0003)
5. **Nothing is stored server-side.** Only feedback the user explicitly consents to send goes to Formspree. (ADR 0004, ADR 0006)
6. **Versions everywhere.** app version (package.json), rules version (catalog), card version (semver in card), prompt versions (lib/prompts.ts), model id (env or default). A change to any prompt or card bumps its version.
7. **Secrets only in the environment.** ANTHROPIC_API_KEY is read server-side by the SDK; never in the browser, the repo, or logs.

## Components
| File | Responsibility | Deterministic? |
|---|---|---|
| content/catalog.json | All routes and their status | Data |
| content/cards/*.json | Approved rule cards | Data |
| lib/schema.ts | zod schemas for every object | Yes |
| lib/cards.ts | Load and validate catalog and cards; resolve card fields and sources | Yes |
| lib/prompts.ts | Versioned system prompts | Data |
| lib/llm.ts | The only place the model is called | No (model) |
| lib/guards.ts | Automatic backstops | Yes |
| lib/mock.ts | Labelled stand-in when no key is set (dev and tests only) | Yes |
| lib/pipeline.ts | Orchestration and trace | Yes |
| app/api/ask/route.ts | HTTP boundary | Yes |
| app/page.tsx, app/privacy/page.tsx | UI | Yes |
| app/Feedback.tsx | Opt-in feedback form, posts to Formspree from the browser | Yes |
| scripts/run-evals.ts, evals/cases.json | Eval harness | Yes (scoring) |

## Stack
Next.js 16 (App Router) on Vercel, Node runtime; TypeScript 5 (strict); zod 4; @anthropic-ai/sdk 1.x; node:test via tsx. (ADR 0005)

## Known limits (see 07-tech-debt.md)
Model output is not fully repeatable; the trace records what happened, not what would happen again. Guards catch classes of error, not all errors.
