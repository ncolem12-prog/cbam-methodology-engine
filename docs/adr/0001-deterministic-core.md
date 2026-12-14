# ADR 0001: The model classifies and drafts; code decides and checks
Status: accepted 2026-12-12 (Nicole: "compliance math stays deterministic and never lives in an agent").
Context: CBAM answers must be correct and checkable. Models are good at reading messy questions and writing plain English, and unreliable at arithmetic and at staying inside sources.
Decision: Two model calls only (classify, compose), both forced into a JSON tool schema and validated. Route status, card choice, and whether to show an answer are code. No calculations in v1.
Consequences: Narrower answers; some questions get "not covered". A future calculation engine is a separate deterministic module with its own chain evals (golden case: Guidance 5b p. 18).
