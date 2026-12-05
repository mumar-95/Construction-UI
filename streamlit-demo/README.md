# BuildFlow AI — Frontend Demo UI

A Streamlit demonstration UI for the BuildFlow AI construction & real estate multi-agent platform. Clients can navigate an Overview dashboard and five agent workspaces with illustrative sample data. This phase is UI-only — no real AI, auth, database, or external integrations.

## Pages

- **Overview Dashboard** — project summary, progress, pending items, activity, agent shortcuts
- **Legal Agent** — document upload (UI), checklist, review status, sample feasibility
- **Market & Sales Agent** — rate filters, property comps, profitability, promotion status
- **Architecture Agent** — sketch upload (UI), project details, plan preview, design status
- **Construction & Operations Agent** — vendors, material stock, site progress, daily report
- **Testing Agent** — agent selection, test checklist, pass/fail results, activity log

## Setup

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
streamlit run app.py
```

On macOS/Linux, activate with `source .venv/bin/activate`.

## Notes

- All metrics and outputs are labelled as **sample / illustrative**.
- Buttons such as Upload, Analyse, Generate Report, and Run Test show demo feedback only.
- Theme colours: Deep Navy `#183153`, Construction Amber `#F2A12A`, Progress Green `#4E7658`, Professional Blue `#39749B`, Light Grey `#F3F6F8`.
