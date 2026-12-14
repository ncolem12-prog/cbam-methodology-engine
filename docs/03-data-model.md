# Data model

All schemas live in `lib/schema.ts` (zod). This page explains them in plain words.

## Catalog (`content/catalog.json`)
- `rules_version`: the rule set the app serves (now `2025-2547-v1`). Bump when any card's legal basis changes.
- `routes[]`: `id`, `good` (hydrogen | ammonia), `label`, `section` (of 2025/2547), `status` (live | in_review | coming | not_in_v1), `card` (file name or null).
Only `live` routes can produce an answer.

## Rule card (`content/cards/*.json`)
| Field | Meaning |
|---|---|
| id, version (semver), status, approved_by, approved_on | Identity and approval. Only `approved` cards load for live routes |
| route_id | Must equal the catalog route id |
| sources{key: {doc, ref, page, tier}} | Every citation used in the card. Tier 1 = law and Commission data; Tier 2 = Commission guidance. Tier 3 never appears |
| scope[] | Good, dates, scope condition, which emissions count, precursors, boundary text (verbatim) |
| streams[] | One row per thing a producer might name: name, aliases, boundary (inside / outside / subtracted / ...), chain, trap, src, confidence, note |
| chain[] | Ordered equation steps with the equation number and plain-words text |
| data_to_monitor[] | What the operator must measure or document |
| caveats[] | Rules that change the answer (Type I vs Type II values, decimal commas, defaults) |
| not_covered[] | What the card does not answer, so the model can say so |

Card field paths used in citations: `scope.<id>`, `streams.<id>`, `chain.step<n>`, `data_to_monitor.<id>`, `caveats.<id>`.

Versioning: patch = wording; minor = new row or caveat; major = change to what is inside/outside or to the chain. Any version change needs Nicole's approval and an eval run.

## Classification (model output #1)
`good`, `route_id` (catalog id | unclear | other_cbam_good | out_of_scope), `topics[]`, `streams_mentioned[]`, `clarifying_question`, `reason`.

## Composed answer (model output #2)
`answer` (2 to 6 sentences), `citations[]` ({claim, card_field}), `not_covered[]`.

## Guard result
`name`, `passed`, `detail`.

## Trace (one per question)
`trace_id`, `created_at`, `app_version`, `rules_version`, `mode` (live | mock), `model`, `prompt_versions`, `input`, `classification`, `route`, `card`, `composed`, `guards[]`, `outcome` (answered | blocked_by_guard | route_not_live | not_covered_yet | clarify | out_of_scope | error), `shown_to_user`, `duration_ms`.

## Eval case (`evals/cases.json`)
`id`, `eval_ref` (number in Nicole's eval set), `question`, `expect` {outcome, route_id, must_match_any[], must_not_match[]}. Results: `evals/results/<timestamp>.json` with the full trace per case.

## Feedback submission (Formspree, opt-in only)
`verdict`, `comment`, `email` (optional), `question`, `answer`, `outcome`, `trace_id`, `trace` (full JSON as text). Sent only after the consent box is ticked.
