"""Construction & Operations Agent — vendors, materials, site progress, daily report."""

from __future__ import annotations

import pandas as pd
import streamlit as st

from components.cards import progress_bar, sample_banner, section_title, status_badge
from components.demo_actions import generate_report_demo
from components.header import render_header
from data.sample_data import CONSTRUCTION


def render() -> None:
    project = render_header(
        "Construction & Operations Agent",
        "Vendors, materials, site progress and daily activity",
    )
    sample_banner(f"Construction & Operations sample workspace for {project}")

    section_title("Vendor list")
    vendors = pd.DataFrame(CONSTRUCTION["vendors"])
    st.dataframe(vendors, width="stretch", hide_index=True)

    section_title("Material stock")
    materials = pd.DataFrame(CONSTRUCTION["materials"])
    st.dataframe(materials, width="stretch", hide_index=True)

    section_title("Site progress")
    cols = st.columns(2)
    for idx, zone in enumerate(CONSTRUCTION["site_progress"]):
        with cols[idx % 2]:
            st.markdown(
                f"""
                <div class="bf-card">
                  <h4>{zone["zone"]} {status_badge(zone["status"])}</h4>
                </div>
                """,
                unsafe_allow_html=True,
            )
            progress_bar(zone["pct"])

    section_title("Sample daily activity report")
    st.markdown(
        f'<div class="bf-card"><pre style="white-space:pre-wrap;margin:0;'
        f'font-family:inherit;color:#183153;">{CONSTRUCTION["daily_report"]}</pre></div>',
        unsafe_allow_html=True,
    )

    generate_report_demo(output_key="ops_report_msg")

    if st.button("← Back to Overview", key="ops_back"):
        st.session_state.active_page = "overview"
        st.rerun()
