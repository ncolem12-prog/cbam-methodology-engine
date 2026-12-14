# CBAM Ready Checker V1: Tech Spec + Starter Code

**Goal:** Ship a public Streamlit app tonight that helps industrial companies assess CBAM (EU Carbon Border Adjustment Mechanism) applicability, reporting requirements, and common gaps. Portfolio artifact + lead-gen for Foundry.

**Time budget:** 3-5 hours (V1 only, V2 with document ingestion is later).

**Deliverables:**
- Working Streamlit app deployed to Streamlit Cloud (free)
- Public GitHub repo with README
- Optional: LinkedIn post about the build

---

## Architecture

```
User Input (Streamlit form)
     ↓
Rule-based CBAM applicability check (deterministic)
     ↓
Claude API call for narrative gap analysis + recommendations
     ↓
Formatted output report (Streamlit display + downloadable PDF)
```

**Why this shape:**
- Deterministic rules for CBAM applicability - the regulation is well-defined, no LLM needed to know which products/countries are covered
- LLM for narrative gap analysis - where the flexibility of language helps ("here's what your specific situation likely means")
- Same pattern you designed at Denominator: deterministic layer separated from model layer

---

## Repo structure

```
cbam-ready-checker/
├── app.py                    # main Streamlit UI + orchestration
├── cbam_rules.py             # deterministic applicability logic
├── llm_analyzer.py           # Claude API calls
├── report_generator.py       # formats the output report
├── data/
│   └── cbam_config.json      # CBAM products, countries, thresholds
├── requirements.txt
├── .env.example
├── .streamlit/
│   └── config.toml           # theming
└── README.md
```

---

## Inputs (Streamlit form)

**Company basics:**
- Company name (text)
- Country of primary operations (dropdown)
- Industry (dropdown: Iron/Steel, Aluminum, Cement, Fertilizers, Hydrogen, Electricity, Other)

**Product scope:**
- CBAM-covered products manufactured (multi-select checkboxes)
- Annual production volume in metric tons (number)

**EU trade:**
- Do you export to EU? (yes/no)
- Annual EU trade volume in metric tons (number, if yes)
- Number of EU customers (number, if yes)

**Current compliance state:**
- Current CBAM status (radio: "Not started", "Exploring", "Preparing to report", "Currently reporting", "Full compliance")
- Do you have installation-level emissions data? (yes/no)
- Do you use third-party emissions verification? (yes/no/planning)

**Optional narrative:**
- Anything else about your situation you'd like the analysis to consider (textarea)

---

## Outputs (report)

**Section 1: CBAM Applicability Assessment**
- Deterministic yes/no + which product categories apply
- Which reporting phase applies (transitional vs definitive)

**Section 2: Reporting Requirements**
- What you need to report
- When deadlines fall
- Who verifies

**Section 3: Common Gaps for Your Industry**
- LLM-generated based on industry + current state
- Specific to inputs, not generic

**Section 4: Estimated Timeline to Compliance**
- If not compliant yet, realistic timeline given their current state
- Key milestones

**Section 5: Recommended Next Steps**
- 3-5 specific actions
- Ordered by priority
- Realistic scope

**Section 6: Where This Assessment Falls Short**
- Honest disclosure: this is a screening tool, not a formal compliance opinion
- Recommend consultation with qualified advisor for detailed engagement

---

## Starter Code

### `requirements.txt`

```
streamlit>=1.32.0
anthropic>=0.34.0
python-dotenv>=1.0.0
reportlab>=4.0.0
```

### `.env.example`

```
ANTHROPIC_API_KEY=your_key_here
```

### `data/cbam_config.json`

```json
{
  "covered_products": {
    "Iron/Steel": {
      "cn_codes": ["7201", "7202", "7203", "7205-7229"],
      "reporting_scope": "direct + indirect emissions",
      "verification_required": true
    },
    "Aluminum": {
      "cn_codes": ["7601", "7603-7616"],
      "reporting_scope": "direct + indirect emissions",
      "verification_required": true
    },
    "Cement": {
      "cn_codes": ["2507", "2515", "2517", "2523"],
      "reporting_scope": "direct emissions only (transitional)",
      "verification_required": true
    },
    "Fertilizers": {
      "cn_codes": ["2808", "2814", "2834", "3102", "3105"],
      "reporting_scope": "direct + indirect emissions",
      "verification_required": true
    },
    "Hydrogen": {
      "cn_codes": ["2804.10"],
      "reporting_scope": "direct + indirect emissions",
      "verification_required": true
    },
    "Electricity": {
      "cn_codes": ["2716"],
      "reporting_scope": "direct emissions only",
      "verification_required": true
    }
  },
  "excluded_countries": [
    "Iceland", "Liechtenstein", "Norway", "Switzerland"
  ],
  "phase_dates": {
    "transitional_start": "2023-10-01",
    "transitional_end": "2025-12-31",
    "definitive_start": "2026-01-01",
    "full_financial_obligation": "2026-01-01"
  },
  "reporting_deadlines": {
    "quarterly_transitional": "one month after end of each quarter",
    "annual_definitive": "31 May of following year"
  }
}
```

### `cbam_rules.py`

```python
"""Deterministic CBAM applicability logic. Rule-based, no LLM."""
import json
from pathlib import Path
from datetime import date

def load_config():
    config_path = Path(__file__).parent / "data" / "cbam_config.json"
    with open(config_path) as f:
        return json.load(f)

def check_applicability(inputs: dict) -> dict:
    """
    Given user inputs, return CBAM applicability assessment.
    Deterministic - based on the regulation, not LLM interpretation.
    """
    config = load_config()
    
    result = {
        "applies": False,
        "reasons": [],
        "covered_products": [],
        "current_phase": None,
        "reporting_scope": [],
        "verification_required": False
    }
    
    # Not applicable if not exporting to EU
    if not inputs.get("exports_to_eu"):
        result["reasons"].append("No exports to EU declared. CBAM applies only to goods imported into the EU.")
        return result
    
    # Not applicable if country is excluded (EEA + Switzerland)
    if inputs.get("country") in config["excluded_countries"]:
        result["reasons"].append(f"{inputs['country']} is excluded from CBAM as EEA/Switzerland member.")
        return result
    
    # Check if any products are covered
    products = inputs.get("products", [])
    covered = [p for p in products if p in config["covered_products"]]
    
    if not covered:
        result["reasons"].append("None of the products listed are currently in scope for CBAM.")
        return result
    
    # If we got here, CBAM applies
    result["applies"] = True
    result["covered_products"] = covered
    result["reasons"].append(f"CBAM applies. Your products in scope: {', '.join(covered)}.")
    
    # Determine current phase
    today = date.today()
    definitive_start = date.fromisoformat(config["phase_dates"]["definitive_start"])
    if today >= definitive_start:
        result["current_phase"] = "definitive"
        result["reasons"].append("Currently in definitive phase (financial obligation applies).")
    else:
        result["current_phase"] = "transitional"
        result["reasons"].append("Currently in transitional phase (reporting only).")
    
    # Aggregate reporting scope
    scopes = set()
    for p in covered:
        scopes.add(config["covered_products"][p]["reporting_scope"])
        if config["covered_products"][p]["verification_required"]:
            result["verification_required"] = True
    result["reporting_scope"] = list(scopes)
    
    return result

def estimate_timeline(inputs: dict, applicability: dict) -> dict:
    """Estimate realistic timeline to compliance based on current state."""
    if not applicability["applies"]:
        return {"applicable": False}
    
    current_status = inputs.get("current_status", "Not started")
    has_data = inputs.get("has_emissions_data", False)
    has_verification = inputs.get("has_verification", "no")
    
    # Rough estimate in weeks based on current state
    if current_status == "Full compliance":
        weeks = 0
        milestones = ["Already compliant. Maintain current reporting cadence."]
    elif current_status == "Currently reporting":
        weeks = 4
        milestones = ["Refine data quality", "Prepare for verification audit", "Document methodology"]
    elif current_status == "Preparing to report":
        weeks = 12
        milestones = ["Complete installation-level emissions data collection", "Engage third-party verifier", "Submit first report"]
    elif current_status == "Exploring":
        weeks = 24
        milestones = ["Baseline current emissions data", "Identify installation boundaries", "Engage third-party verifier", "Build reporting workflow", "Submit first report"]
    else:  # Not started
        weeks = 36
        milestones = ["Assess installation boundaries", "Baseline emissions data collection", "Select methodology", "Engage third-party verifier", "Build reporting workflow", "Submit first report"]
    
    # Add time if no data or verification
    if not has_data:
        weeks += 8
        milestones.insert(0, "Install emissions measurement infrastructure")
    if has_verification == "no":
        weeks += 4
        milestones.append("Complete first third-party verification cycle")
    
    return {
        "applicable": True,
        "estimated_weeks": weeks,
        "milestones": milestones
    }
```

### `llm_analyzer.py`

```python
"""LLM-powered gap analysis and recommendations using Claude API."""
import os
from anthropic import Anthropic

client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """You are a CBAM (EU Carbon Border Adjustment Mechanism) compliance advisor helping industrial operators assess their readiness. You are direct, specific, and grounded in the actual regulation.

Rules:
- Only make claims you can back with reasoning from the regulation
- If uncertain, say so explicitly
- Recommend consultation with qualified advisor for anything requiring formal compliance opinion
- No fluff, no marketing language, no vague reassurance
- Format output in markdown with clear sections
"""

def analyze_gaps_and_recommend(inputs: dict, applicability: dict, timeline: dict) -> str:
    """Generate narrative gap analysis and recommendations."""
    
    if not applicability["applies"]:
        return f"""### CBAM Does Not Currently Apply

Based on the information provided, CBAM does not currently apply to your operations. Reasons:

{chr(10).join(f'- {r}' for r in applicability["reasons"])}

**Recommendation:** Monitor CBAM expansion. The regulation is expected to expand to additional products in 2028+. If your product mix or EU exposure changes, reassess.
"""
    
    prompt = f"""
Company profile:
- Industry: {inputs.get('industry')}
- Country: {inputs.get('country')}
- Products in scope: {', '.join(applicability['covered_products'])}
- Current CBAM status: {inputs.get('current_status')}
- Has installation-level emissions data: {inputs.get('has_emissions_data')}
- Third-party verification status: {inputs.get('has_verification')}
- Annual EU trade volume: {inputs.get('eu_trade_volume', 'not specified')} metric tons
- Current phase: {applicability['current_phase']}
- Additional context: {inputs.get('additional_context', 'none')}

Estimated timeline to full compliance: {timeline['estimated_weeks']} weeks

Provide a gap analysis with three sections:

1. **Common Gaps for {inputs.get('industry')} Operators at Your Stage**
   Specific gaps typical for this industry at this compliance stage. 3-5 items.

2. **Priority Recommendations for the Next 90 Days**
   Ordered by priority. 3-5 specific, actionable steps. Include realistic effort estimates.

3. **Risk Areas to Flag Internally**
   What their compliance team should be raising internally. 2-3 items.

Be specific to their situation. Do not repeat information already in the applicability check.
"""
    
    response = client.messages.create(
        model="claude-sonnet-5",
        max_tokens=2000,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}]
    )
    
    return response.content[0].text
```

### `app.py`

```python
"""CBAM Ready Checker V1 - Streamlit app."""
import streamlit as st
from dotenv import load_dotenv
from cbam_rules import check_applicability, estimate_timeline, load_config
from llm_analyzer import analyze_gaps_and_recommend

load_dotenv()
config = load_config()

st.set_page_config(page_title="CBAM Ready Checker", page_icon="🌍", layout="wide")

st.title("CBAM Ready Checker")
st.markdown("""
A screening tool for industrial operators to assess EU Carbon Border Adjustment Mechanism (CBAM) 
applicability, reporting requirements, and readiness gaps.

**This is a screening tool, not a formal compliance opinion.** For detailed engagement, consult a 
qualified CBAM advisor.
""")

st.divider()

with st.form("cbam_inputs"):
    st.header("Your Situation")
    
    col1, col2 = st.columns(2)
    with col1:
        company_name = st.text_input("Company name (optional)")
        country = st.selectbox("Country of primary operations", 
            ["", "China", "India", "Turkey", "Russia", "United States", "United Kingdom", 
             "South Korea", "Brazil", "Ukraine", "Norway", "Iceland", "Switzerland", "Other"])
        industry = st.selectbox("Industry",
            ["", "Iron/Steel", "Aluminum", "Cement", "Fertilizers", "Hydrogen", "Electricity", "Other"])
    
    with col2:
        exports_to_eu = st.radio("Do you export to the EU?", ["Yes", "No"], horizontal=True)
        eu_trade_volume = st.number_input("Annual EU trade volume (metric tons)", 
            min_value=0, value=0, step=100)
        production_volume = st.number_input("Annual production volume (metric tons)",
            min_value=0, value=0, step=100)
    
    st.subheader("CBAM-Covered Products")
    st.caption("Select all products you manufacture that fall in these CBAM categories.")
    products = st.multiselect("Products in scope",
        list(config["covered_products"].keys()))
    
    st.subheader("Current Compliance State")
    current_status = st.radio("Current CBAM status",
        ["Not started", "Exploring", "Preparing to report", "Currently reporting", "Full compliance"],
        horizontal=False)
    
    col3, col4 = st.columns(2)
    with col3:
        has_emissions_data = st.radio("Do you have installation-level emissions data?",
            ["Yes", "No"], horizontal=True)
    with col4:
        has_verification = st.radio("Third-party emissions verification?",
            ["Yes", "No", "Planning"], horizontal=True)
    
    additional_context = st.text_area("Additional context (optional)",
        placeholder="Anything else about your situation you'd like the analysis to consider...")
    
    submitted = st.form_submit_button("Run Assessment", type="primary")

if submitted:
    inputs = {
        "company_name": company_name,
        "country": country,
        "industry": industry,
        "exports_to_eu": exports_to_eu == "Yes",
        "eu_trade_volume": eu_trade_volume,
        "production_volume": production_volume,
        "products": products,
        "current_status": current_status,
        "has_emissions_data": has_emissions_data == "Yes",
        "has_verification": has_verification.lower(),
        "additional_context": additional_context
    }
    
    with st.spinner("Running deterministic applicability check..."):
        applicability = check_applicability(inputs)
    
    with st.spinner("Estimating timeline..."):
        timeline = estimate_timeline(inputs, applicability)
    
    st.divider()
    st.header("Assessment Results")
    
    # Applicability
    if applicability["applies"]:
        st.success(f"**CBAM Applies.** Products in scope: {', '.join(applicability['covered_products'])}")
    else:
        st.info("**CBAM does not currently apply based on the information provided.**")
    
    for reason in applicability["reasons"]:
        st.markdown(f"- {reason}")
    
    # Timeline
    if timeline.get("applicable"):
        st.subheader(f"Estimated Timeline to Full Compliance: ~{timeline['estimated_weeks']} weeks")
        for i, milestone in enumerate(timeline["milestones"], 1):
            st.markdown(f"{i}. {milestone}")
    
    # LLM narrative
    with st.spinner("Generating gap analysis and recommendations..."):
        narrative = analyze_gaps_and_recommend(inputs, applicability, timeline)
    
    st.markdown(narrative)
    
    st.divider()
    st.caption("""
    **Disclaimer:** This is a screening tool built as a portfolio artifact. It is not a formal 
    compliance opinion. For detailed engagement, consult a qualified CBAM advisor or verification 
    firm (Bureau Veritas, DNV, SGS, Intertek, etc.).
    
    Built by Nicole Myers as part of the [Foundry AI Ops](https://foundryaiops.com) portfolio.
    """)
```

### `.streamlit/config.toml`

```toml
[theme]
primaryColor = "#1c1917"
backgroundColor = "#fafaf9"
secondaryBackgroundColor = "#f5f5f4"
textColor = "#1c1917"
font = "sans serif"
```

---

## Deployment steps (10 min)

1. Create GitHub repo `cbam-ready-checker`
2. Push all files above
3. Get an Anthropic API key from console.anthropic.com
4. Go to streamlit.io/cloud, sign in with GitHub
5. Deploy from your repo
6. Add `ANTHROPIC_API_KEY` as a secret in Streamlit Cloud settings
7. Test the live URL
8. Add live URL to your README
9. Post to LinkedIn

---

## Post it lands (LinkedIn post outline)

Draft after V1 ships:

> Built a CBAM Ready Checker over an evening as a portfolio artifact for [Foundry AI Ops](https://foundryaiops.com). 
> 
> Industrial operators subject to EU CBAM regulation have to assess applicability, gather emissions data, engage verifiers, and build reporting workflows. Most are doing this with spreadsheets and generic consulting decks. 
> 
> The pattern I keep seeing: teams need a fast first-pass assessment before they engage a formal advisor. Something to help them scope, budget, and prepare for the real engagement.
> 
> V1 is text-based (rule-based CBAM applicability + LLM-powered gap analysis + timeline estimation). V2 will add multimodal document ingestion - upload your PFD or P&ID and the tool extracts emissions sources and installation boundaries.
> 
> Design pattern is the same one I built at Denominator: deterministic layer separated from model layer. Rules for what CBAM covers (clear and stable). LLM for narrative gap analysis (where language flexibility helps).
> 
> Try it: [Streamlit URL]  
> Code: [GitHub URL]  
> Feedback welcome, especially from CBAM operators and consultants.

---

## What to skip for V1

- User authentication (just anonymous use)
- Saving results to database (just download PDF)
- Multiple language support
- Integration with EU CBAM portal APIs
- Full CN code lookup (basic product categories only)
- V2 features: document upload, multimodal analysis, schematic parsing

---

## Time-box: STOP building at 4 hours in

If you hit 4 hours and it's not working end-to-end, ship what you have with honest "V1 in progress" README. Don't perfect it. Ship + iterate.
