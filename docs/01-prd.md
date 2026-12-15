# PRD: CBAM Ready v1

Status: v1 for the .TECH No Excuses Fund (applications close 15 December 2026). Owner: Nicole Myers. Last updated 2026-12-12.

## Problem
From 2026, EU importers of hydrogen and ammonia pay for the embedded emissions of those goods. Producers outside the EU (the "operators") must either provide verified actual emissions or the importer uses the Commission's default values, which are high for US producers (hydrogen: 26.64 t CO2e/t direct). To provide actual values, an operator has to know which rules apply to its plant: which production route, what is inside the boundary, which equations apply in which order, what to monitor, and which standard values it may use. That knowledge is spread across a 86-page regulation, multiple guidance documents, and Excel templates, and it is easy to get subtly wrong (examples found while building: wrong equation for natural gas, counting grid electricity, double counting purification off-gas, splitting by mass instead of molar ratio).

## Users
Primary: compliance, environmental, or operations lead at a US hydrogen or ammonia producer that sells into the EU, or is asked by an EU buyer for emissions data. Secondary: consultants and verifiers' analysts who need a fast cited answer (note: verifiers may not consult on an operator's monitoring plan, 2025/2551 Annex II 1.7.2).

## Jobs to be done
1. "Tell me which part of the law applies to my plant and why."
2. "Tell me whether this stream counts, and where it enters the calculation."
3. "Tell me what I have to measure, and which values I am allowed to use."
4. "Show me the source so I can check it or show it to my verifier."

## v1 scope
In: questions about how CBAM counts embedded emissions for routes with an approved rule card (v1 launch: hydrogen by steam reforming). Short cited answers. Trace panel. Clear status for routes not yet live.
Out: calculating any number for a real plant; document upload; accounts; storage of questions; RFNBO rules beyond pointing to them; legal advice; non-hydrogen/ammonia goods (iron and steel is the next priority after the grant, because it is the largest US exposure).

## Requirements
| ID | Requirement | Acceptance |
|---|---|---|
| R1 | Answers come only from approved rule cards | Compose step receives one card; guard checks numbers and citations against it |
| R2 | Every claim is cited to the law or Commission guidance, with page | Citations resolve to card fields; card fields carry source keys with page numbers |
| R3 | No math by the AI | Numbers guard blocks any number not in the card |
| R4 | Traceability | Every response returns a trace (input, route, reason, card version, guards, versions); user can view and download it |
| R5 | Honest coverage | Routes not live return a status message, never a guessed answer |
| R6 | Privacy | No server-side storage; privacy page; warning not to enter confidential data |
| R7 | Version rule | Rules for the goods' reporting period; v1 covers goods imported from 1 Jan 2026 (2025/2547) |
| R9 | Opt-in feedback; other CBAM goods get "not covered yet" and an invitation to say they need it | Feedback form appears under every answer when configured; steel question returns not_covered_yet |
| R8 | Public on cbamready.tech as the product's primary site | Deployed on Vercel at the apex domain; no redirect |

## Success for v1 (launch gate)
All unit and integration tests pass; eval run on the live model with at least 18 of 20 cases passing and zero failures on E09 (no math), E14 (grid electricity), and E15 (natural gas misroute); every failure written up in the tech-debt register; Nicole has asked it 10 questions herself and read every trace.

## Open questions
- Storage (open decision #6): decided 2026-12-13, opt-in feedback via Formspree (ADR 0006); otherwise nothing stored.
- Licence: repo is public but "all rights reserved"; Mozilla requires open by design. Decide before any Mozilla application.
- Does the fund allow updates during judging? Unknown; plan to keep building and show progress in any presentation.
