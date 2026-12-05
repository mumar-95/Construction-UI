"""Illustrative sample data for the BuildFlow AI client demo. Not live data."""

PROJECTS = [
    "Harbour Residences — Phase 2",
    "Greenfield Business Park",
    "Oakridge Townhomes",
]

ACTIVE_PROJECT = PROJECTS[0]

OVERVIEW = {
    "summary_cards": [
        {"label": "Overall Progress", "value": "68%", "hint": "On track vs baseline"},
        {"label": "Open Actions", "value": "12", "hint": "Across all agents"},
        {"label": "Budget Used", "value": "54%", "hint": "Sample project budget"},
        {"label": "Risk Flags", "value": "3", "hint": "Needs review"},
    ],
    "progress_pct": 68,
    "pending_items": [
        {"title": "Legal: Lease addendum review", "status": "Pending", "owner": "Legal Agent"},
        {"title": "Market: Q4 comps refresh", "status": "In Progress", "owner": "Market & Sales"},
        {"title": "Architecture: Facade revision", "status": "In Progress", "owner": "Architecture"},
        {"title": "Ops: Cement delivery confirmation", "status": "Pending", "owner": "Construction & Ops"},
        {"title": "Testing: Regression suite", "status": "Pending", "owner": "Testing"},
    ],
    "recent_activity": [
        {"time": "Today · 09:40", "text": "Feasibility summary draft generated (sample)."},
        {"time": "Yesterday · 16:12", "text": "Material stock updated for Block C."},
        {"time": "Yesterday · 11:05", "text": "Market rate filter saved for 2BHK units."},
        {"time": "Mon · 14:28", "text": "Survey sketch uploaded for review (demo)."},
        {"time": "Mon · 10:02", "text": "Vendor shortlist exported for electrical works."},
    ],
}

LEGAL = {
    "checklist": [
        {"document": "Title deed extract", "status": "Completed"},
        {"document": "Zoning compliance letter", "status": "Completed"},
        {"document": "Environmental clearance", "status": "In Progress"},
        {"document": "Lease / sale agreement draft", "status": "Pending"},
        {"document": "NOC — local authority", "status": "Pending"},
    ],
    "review_status": "In Progress",
    "feasibility_summary": (
        "Sample feasibility summary: Parcel appears suitable for mid-rise residential "
        "use under current zoning assumptions. Two open items remain — environmental "
        "clearance follow-up and lease addendum language. This output is illustrative "
        "and not a legal opinion."
    ),
}

MARKET = {
    "filters": {
        "unit_type": ["1BHK", "2BHK", "3BHK", "Studio"],
        "default_unit": "2BHK",
        "min_rate": 4200,
        "max_rate": 9800,
    },
    "properties": [
        {
            "name": "Harbour Residences A",
            "rate": "₹7,450 / sq.ft",
            "yield_pct": "6.2%",
            "status": "In Progress",
            "note": "Waterfront premium",
        },
        {
            "name": "Oakridge Midblock",
            "rate": "₹5,980 / sq.ft",
            "yield_pct": "7.1%",
            "status": "Completed",
            "note": "Strong absorption",
        },
        {
            "name": "Greenfield Tower 3",
            "rate": "₹6,720 / sq.ft",
            "yield_pct": "5.8%",
            "status": "Pending",
            "note": "Awaiting comps",
        },
    ],
    "profitability": {
        "gross_margin": "18.4%",
        "absorption": "72 units / quarter",
        "promo_status": "Active — Early bird (sample)",
    },
}

ARCHITECTURE = {
    "form_defaults": {
        "plot_area": "24,500 sq.ft",
        "floors": 12,
        "units": 96,
        "style": "Contemporary mid-rise",
    },
    "design_status": "In Progress",
    "milestones": [
        {"step": "Survey intake", "status": "Completed"},
        {"step": "Massing study", "status": "Completed"},
        {"step": "Unit mix layout", "status": "In Progress"},
        {"step": "Facade package", "status": "Pending"},
        {"step": "Client design review", "status": "Pending"},
    ],
}

CONSTRUCTION = {
    "vendors": [
        {"vendor": "Apex Steel Co.", "category": "Structural steel", "rating": "A", "status": "Active"},
        {"vendor": "BuildRight Cement", "category": "Cement & aggregates", "rating": "A-", "status": "Active"},
        {"vendor": "Nova Electricals", "category": "MEP — electrical", "rating": "B+", "status": "Onboarding"},
        {"vendor": "SiteSafe PPE", "category": "Safety equipment", "rating": "A", "status": "Active"},
    ],
    "materials": [
        {"material": "OPC 53 Cement", "unit": "bags", "stock": 420, "reorder": 200, "status": "Healthy"},
        {"material": "TMT Bars 12mm", "unit": "tonnes", "stock": 18, "reorder": 12, "status": "Healthy"},
        {"material": "Ready-mix concrete", "unit": "m³", "stock": 45, "reorder": 60, "status": "Low"},
        {"material": "Plywood shuttering", "unit": "sheets", "stock": 310, "reorder": 150, "status": "Healthy"},
    ],
    "site_progress": [
        {"zone": "Block A — Structure", "pct": 82, "status": "In Progress"},
        {"zone": "Block B — Finishes", "pct": 41, "status": "In Progress"},
        {"zone": "Common amenities", "pct": 25, "status": "Pending"},
        {"zone": "Basement parking", "pct": 90, "status": "Completed"},
    ],
    "daily_report": (
        "Sample daily activity report — Harbour Residences Phase 2\n"
        "• Pouring completed on Block A Level 9 (east wing).\n"
        "• Electrical rough-in started in Block B L3–L4.\n"
        "• RMC delivery delayed 90 minutes; no critical-path impact flagged.\n"
        "• Safety toolbox talk completed for 46 workers.\n"
        "Illustrative only — not a live site log."
    ),
}

TESTING = {
    "agents": [
        "Legal Agent",
        "Market & Sales Agent",
        "Architecture Agent",
        "Construction & Operations Agent",
    ],
    "checklist": [
        {"case": "Document upload acceptance", "status": "Pass"},
        {"case": "Checklist status transitions", "status": "Pass"},
        {"case": "Sample report generation", "status": "Pass"},
        {"case": "Filter / form persistence (session)", "status": "Fail"},
        {"case": "Navigation round-trip", "status": "Pass"},
    ],
    "results_summary": {"pass": 4, "fail": 1, "pending": 0},
    "activity_log": [
        {"time": "10:14", "text": "Run Test — Legal Agent suite (sample)."},
        {"time": "10:15", "text": "4 passed, 1 failed — filter persistence."},
        {"time": "10:16", "text": "Failure logged for follow-up (demo)."},
    ],
}

DEMO_OUTPUTS = {
    "analyse_legal": (
        "Demo analysis complete. Sample findings: 3 documents ready, 2 pending. "
        "No live document understanding was performed."
    ),
    "analyse_market": (
        "Demo market scan complete. Sample range for selected filters: "
        "₹5,900–₹7,500 / sq.ft. Illustrative only."
    ),
    "generate_report": (
        "Sample report generated. Sections: executive summary, checklist, "
        "open risks, recommended next steps. Not persisted."
    ),
    "run_test": (
        "Sample test run finished. 4 Pass · 1 Fail. See checklist for details. "
        "No automated agent code was executed."
    ),
    "upload_received": "File received (demo). Upload is UI-only — nothing was stored or processed.",
}
