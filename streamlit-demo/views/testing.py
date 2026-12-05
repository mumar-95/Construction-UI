"""Testing Agent — agent selection, checklist, results, activity log."""

from __future__ import annotations

import pandas as pd
import streamlit as st

from components.cards import list_items, metric_card, sample_banner, section_title
from components.demo_actions import run_test_demo
from components.header import render_header
from data.sample_data import TESTING


def render() -> None:
    project = render_header("Testing Agent", "Sample test checklist, results and activity log")
    sample_banner(f"Testing Agent sample workspace for {project}")

    left, right = st.columns([1, 1.2])

    with left:
        section_title("Agent selection")
        agent = st.selectbox("Target agent", TESTING["agents"], key="testing_agent_select")
        st.caption(f"Tests will run against: {agent} (demo only).")
        run_test_demo(output_key="testing_run_msg")

        section_title("Results summary")
        summary = TESTING["results_summary"]
        c1, c2, c3 = st.columns(3)
        with c1:
            metric_card("Pass", str(summary["pass"]), "Sample")
        with c2:
            metric_card("Fail", str(summary["fail"]), "Sample")
        with c3:
            metric_card("Pending", str(summary["pending"]), "Sample")

    with right:
        section_title("Sample test checklist")
        df = pd.DataFrame(TESTING["checklist"])
        st.dataframe(df, width="stretch", hide_index=True)

        section_title("Activity log")
        list_items(TESTING["activity_log"], title_key="text", meta_key="time")

    if st.button("← Back to Overview", key="testing_back"):
        st.session_state.active_page = "overview"
        st.rerun()
