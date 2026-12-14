# ADR 0004: No server-side storage in v1
Status: accepted 2026-12-12; amended 2026-12-13 by ADR 0006 (opt-in feedback). The app itself still stores nothing.
Decision: The app stores nothing. The trace is returned to the browser and can be downloaded by the user.
Consequences: No usage analytics and no record of real failures unless users send their trace. Hosting and model providers may keep operational logs under their own terms (stated on the privacy page). If storage is added, it is opt-in and the privacy page changes first.
