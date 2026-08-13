# CBAM Methodology Engine

Eval-first prototype for an AI product that classifies hydrogen production descriptions into the correct EU CBAM regulatory route.

## What this is

The CBAM (Carbon Border Adjustment Mechanism) Implementing Regulation requires importers of hydrogen into the EU to report embedded emissions using the calculation methodology specific to their production route. There are three defined routes for hydrogen, each with a different equation and different emissions allocation logic.

A producer who selects the wrong route — even unintentionally — reports incorrect embedded emissions, faces audit and penalty exposure, and risks shipments being blocked at EU customs.

The Methodology Engine takes a plain-language description from a producer ("we make green hydrogen via water electrolysis using solar electricity") and returns the correct CBAM classification with citation, equation reference, and certification check requirements.

## Contents

- **`cbam_eval_001_methodology_matching.md`** — eval test case for the primary failure mode: route conflation between Electrolysis of Water (Section 3.6.2.2) and Chlor-Alkali Electrolysis (Section 3.6.2.3). Both route names contain the word "electrolysis," which is the source of the conflation risk.
- **`cbam_methodology_engine_demo.html`** — working prototype demonstrating the classification UX. Keyword-based routing logic, no live LLM call. Built to validate the product experience before model integration.

## Design intent

- **Eval-first development.** The test case was written before the prototype, defining what success looks like at the classification step.
- **Honest ambiguity handling.** When user input lacks enough signal to disambiguate routes, the system asks for clarification rather than guessing. Trust in regulated workflows is earned through asking, not guessing.
- **Structured output.** All classifications return JSON with required fields (route, primary product, equation, citation, certification check), enabling downstream programmatic validation.

## Source regulation

CBAM Implementing Regulation (EU) 2023/1773, Annex II, Section 3.6 (Hydrogen production routes).

## Built by

Nicole Myers / Foundry AI Ops — June 2026.
