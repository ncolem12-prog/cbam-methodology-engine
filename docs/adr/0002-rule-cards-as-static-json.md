# ADR 0002: Rule cards are static, versioned JSON, one per route
Status: accepted 2026-12-12.
Context: The tool must answer from the law, with a citation per claim, and a human must approve what it can say.
Decision: Each route has one rule card (JSON) with: scope items, one row per source stream (boundary, chain, trap), the equation chain, data to monitor, caveats, not-covered list, and a source dictionary (document, section, PDF page, tier). Cards are drafted in markdown with Nicole, converted to JSON, validated at build time, and served only if status is approved.
Alternatives: retrieval over the full regulation text (rejected for v1: harder to guarantee scope and citations); a database (rejected: no need, adds an attack surface).
Consequences: Adding a route = writing and approving a card plus flipping its catalog status. The markdown and JSON can drift: see tech debt TD-03.
