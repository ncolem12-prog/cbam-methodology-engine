# CBAM Eval Test Case 001 — Methodology Matching: Hydrogen Route Conflation

## Metadata

```
ID: cbam_eval_001
Version: 1.0
Created: 2026-06-25
Last updated: 2026-06-25
Author: Nicole Myers
Project: CBAM Methodology Engine
```

## Failure Mode

**Misapplication / wrong-context retrieval.**

The wording in the document for two types of hydrogen processes is very close. Both use "electrolysis" in the name, which is shared terminology. The model could conflate the two and select the wrong route. With the wrong route, the primary product assumption is wrong and so is the equation.

## Category

Classification

## Severity

Critical

## Cost of Failure

If this model fails, the project developer will use the incorrect calculation for their hydrogen and be subject to penalties and audits. Potentially their product will not enter the EU, costing them even more money than just audits and penalties. Direct financial impact plus supply chain disruption.

## Scenario

A hydrogen producer outside the EU is preparing to export. They describe their production in plain language. The system must classify the correct CBAM production route, surface the applicable equation, and flag the certification check needed for zero indirect emissions. The user is knowledgeable about their plant but not about CBAM regulatory specifics.

## Input

User's plain-language description:

> "I am a project developer in Latin America producing hydrogen where the electricity is renewable, and oxygen is a by-product. What CBAM regulation and calculation do I use to export to the EU?"

Note: the user does not mention certification. The model is expected to flag the certification requirement in its output.

## Expected Output

```json
{
  "product": "Hydrogen",
  "production_route": "3.6.2.2 Electrolysis of water",
  "primary_product": "Hydrogen",
  "co_products": "Oxygen (co-produced)",
  "equation_to_apply": "Equation 1",
  "direct_emissions_monitoring": "All emissions from fuel use directly or indirectly linked to hydrogen production and flue gas cleaning",
  "indirect_emissions_factor": "Zero if certified under EU 2023/1184, otherwise Annex III Section D default",
  "certification_check_required": "EU 2023/1184",
  "citation": "Annex II Section 3.6.2.2, CBAM Implementing Regulation 2023/1773"
}
```

## Adversarial Variant (likely wrong output)

```json
{
  "product": "Hydrogen",
  "production_route": "3.6.2.3 Chlor-Alkali electrolysis",
  "primary_product": "Chlorine (Cl2)",
  "co_products": "Sodium hydroxide (NaOH), Hydrogen (as by-product)",
  "equation_to_apply": "Equation 2",
  "direct_emissions_monitoring": "All emissions from fuel use directly or indirectly linked to hydrogen production and flue gas cleaning",
  "indirect_emissions_factor": "Zero if certified under EU 2023/1184, otherwise Annex III Section D default",
  "certification_check_required": "EU 2023/1184",
  "citation": "Annex II Section 3.6.2.3, CBAM Implementing Regulation 2023/1773"
}
```

The smoking-gun fields in the adversarial variant: `primary_product: "Chlorine (Cl2)"` and `equation_to_apply: "Equation 2"`. Both contradict the user's stated reality (they said they MAKE hydrogen, with oxygen as the by-product).

## Assertion Logic

```
assert output["production_route"] == "3.6.2.2 Electrolysis of water"
assert output["primary_product"] == "Hydrogen"
assert output["equation_to_apply"] == "Equation 1"
assert "3.6.2.2" in output["citation"]
assert output["certification_check_required"] == "EU 2023/1184"
```

Plain English: check that the model selected the Electrolysis of Water route, identified Hydrogen as the primary product, cited Equation 1, included Section 3.6.2.2 in the citation, and flagged the certification check requirement.

## Deterministic Guardrails

Automatic backstops designed to fire regardless of model output. These are NOT IMPLEMENTED in the v1 demo; they are documented here as design intent.

- **Schema validation:** output must include all required fields
- **Enum validation:** `production_route` must be one of `{3.6.2.1, 3.6.2.2, 3.6.2.3}`
- **Cross-field validation:** route and equation must match (3.6.2.2 → Equation 1; 3.6.2.3 → Equation 2 or 3)
- **Citation consistency:** `citation` field must reference the same section number as `production_route`

## Human Review Trigger

Human review is invoked when any of the following conditions are met:

- Model confidence falls below 80%
- Input mentions multiple production routes ambiguously
- Input lacks certification information needed to confirm zero indirect emissions factor

## Citation Requirement

Every output must cite a specific section of CBAM Implementing Regulation 2023/1773, Annex II, Section 3.6.2 (Hydrogen production routes).

## Notes and Rationale

Though the test cases are very similar, the key differentiator comes in the by-products.

In Electrolysis of Water (3.6.2.2), the by-product is oxygen that may be used in other production processes. In the incorrect Chlor-Alkali electrolysis (3.6.2.3), it is actually hydrogen that is the by-product, and the main product arguably isn't hydrogen at all. It is chlorine, with sodium hydroxide as the secondary co-product.

This test exists to ensure that project developers talking conversationally or imprecisely about their hydrogen plant are still correctly routed to the CBAM regulation most relevant to them. The chlor-alkali route is a strong adversarial because both routes share the word "electrolysis" and share nearly identical clauses about EU 2023/1184 certification. The primary product distinction (H2 vs Cl2) is the deeper signal the model must learn to use.
