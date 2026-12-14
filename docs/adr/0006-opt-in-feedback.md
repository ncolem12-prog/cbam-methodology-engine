# ADR 0006: Opt-in feedback through Formspree
Status: accepted 2026-12-13 (Nicole chose option A; supersedes the "store nothing" default in ADR 0004 for feedback only).
Context: We could not see any question users asked, so we could not find errors or learn demand. Logging everything (option B) needs consent banners and a database and collides with "do not enter confidential data".
Decision: Under each answer, an optional form: verdict (right / partly / wrong / need another route or good), comment, optional email, and an explicit consent checkbox. Only on Send, the question, answer, outcome, trace ID and full trace go to Formspree (Nicole's existing account). Form id in NEXT_PUBLIC_FORMSPREE_ID; if unset, the form is hidden.
Consequences: Every submission is both a defect report (replayable as an eval) and a demand signal (Moesta test), especially "I need a good you don't cover". Formspree becomes a data processor (stated on /privacy). Free-tier limits and spam: TD-18.
