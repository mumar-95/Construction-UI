"""Architecture Agent — sketch upload, details form, plan preview, design status."""

from __future__ import annotations

import streamlit as st

from components.cards import list_items, sample_banner, section_title, status_badge
from components.demo_actions import analyse_demo, generate_report_demo, upload_demo
from components.header import render_header
from data.sample_data import ARCHITECTURE, DEMO_OUTPUTS


def render() -> None:
    project = render_header("Architecture Agent", "Survey intake, project details and design status")
    sample_banner(f"Architecture sample workspace for {project}")

    left, right = st.columns([1.1, 1])

    with left:
        section_title("Survey sketch upload")
        st.caption("UI only — sketches are not analysed.")
        upload_demo(
            label="Upload survey sketch / drawing",
            state_key="arch_upload_msg",
            accept=["png", "jpg", "jpeg", "pdf", "dwg"],
        )

        section_title("Project details")
        defaults = ARCHITECTURE["form_defaults"]
        plot = st.text_input("Plot area", value=defaults["plot_area"])
        floors = st.number_input("Floors", min_value=1, max_value=80, value=int(defaults["floors"]))
        units = st.number_input("Units", min_value=1, max_value=2000, value=int(defaults["units"]))
        style = st.text_input("Design style", value=defaults["style"])
        st.caption(f"Form values (demo): {plot} · {floors} floors · {units} units · {style}")

        a1, a2 = st.columns(2)
        with a1:
            analyse_demo(
                "Analyse",
                output_key="arch_analyse_msg",
                sample_text=(
                    "Demo design check complete. Massing and unit-mix assumptions look consistent "
                    "with the sample brief. No generative design was run."
                ),
            )
        with a2:
            generate_report_demo(output_key="arch_report_msg")

    with right:
        section_title("Housing-plan preview")
        st.markdown(
            f"""
            <div class="bf-plan-preview">
              Sample housing-plan preview<br/>
              <span style="font-weight:500;font-size:0.9rem;color:#5A6B7D;">
                {floors}-storey · {units} units · illustrative placeholder
              </span>
            </div>
            """,
            unsafe_allow_html=True,
        )

        section_title("Design status")
        st.markdown(
            f'<div class="bf-card"><p>Current design status: '
            f'{status_badge(ARCHITECTURE["design_status"])}</p></div>',
            unsafe_allow_html=True,
        )
        list_items(
            [
                {"title": m["step"], "status": m["status"], "time": ""}
                for m in ARCHITECTURE["milestones"]
            ],
            title_key="title",
            meta_key="time",
        )

    if st.button("← Back to Overview", key="arch_back"):
        st.session_state.active_page = "overview"
        st.rerun()
