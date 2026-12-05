"""Legal Agent — upload, checklist, review status, feasibility summary."""

from __future__ import annotations

import pandas as pd
import streamlit as st

from components.cards import sample_banner, section_title, status_badge
from components.demo_actions import analyse_demo, generate_report_demo, upload_demo
from components.header import render_header
from data.sample_data import DEMO_OUTPUTS, LEGAL


def render() -> None:
    project = render_header("Legal Agent", "Document intake, checklist and sample feasibility")
    sample_banner(f"Legal Agent sample workspace for {project}")

    left, right = st.columns([1.1, 1])

    with left:
        section_title("Document upload")
        st.caption("UI only — no document understanding is performed.")
        upload_demo(label="Select legal documents", state_key="legal_upload_msg")

        st.markdown("")
        section_title("Actions")
        a1, a2 = st.columns(2)
        with a1:
            analyse_demo(
                "Analyse",
                output_key="legal_analyse_msg",
                sample_text=DEMO_OUTPUTS["analyse_legal"],
            )
        with a2:
            generate_report_demo(output_key="legal_report_msg")

    with right:
        section_title("Review status")
        st.markdown(
            f'<div class="bf-card"><p>Current review status: '
            f'{status_badge(LEGAL["review_status"])}</p></div>',
            unsafe_allow_html=True,
        )

        section_title("Document checklist")
        df = pd.DataFrame(LEGAL["checklist"])
        st.dataframe(df, width="stretch", hide_index=True)

    section_title("Sample feasibility summary")
    st.markdown(
        f'<div class="bf-card"><p>{LEGAL["feasibility_summary"]}</p></div>',
        unsafe_allow_html=True,
    )

    if st.button("← Back to Overview", key="legal_back"):
        st.session_state.active_page = "overview"
        st.rerun()
