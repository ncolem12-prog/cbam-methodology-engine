# ADR 0003: One trace schema for the user panel and for evals
Status: accepted 2026-12-12 (Nicole: trace panel is v1).
Decision: Every response returns a Trace (lib/schema.ts): input, classification with reason, route, card id and version, composed answer and citations, guard results, outcome, what was shown, versions, timing. The UI shows it; the eval runner stores it per case.
Consequences: Any real failure can become an eval with no rewriting. Public wording is "traceable", not "auditable", until versions are pinned per deploy and traces are tamper-evident (hash-chained ledger, platform design).
