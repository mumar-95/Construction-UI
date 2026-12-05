"""Overview Dashboard — project summary, activity, agent shortcuts."""

from __future__ import annotations

import streamlit as st

from components.cards import list_items, metric_card, progress_bar, sample_banner, section_title
from components.header import render_header
from data.sample_data import OVERVIEW
from navigation import PAGE_META


def render() -> None:
    project = render_header("Overview Dashboard", "Project summary and shortcuts to all agents")
    sample_banner(f"Illustrative overview for sample project: {project}")

    cards = OVERVIEW["summary_cards"]
    cols = st.columns(4)
    for col, card in zip(cols, cards):
        with col:
            metric_card(card["label"], card["value"], card["hint"])

    section_title("Overall progress")
    with st.container(border=True):
        progress_bar(OVERVIEW["progress_pct"], label=f"{project} overall")
        st.caption("Sample progress against the demo baseline schedule.")

    left, right = st.columns(2)
    with left:
        section_title("Pending items")
        list_items(OVERVIEW["pending_items"], title_key="title", meta_key="")
    with right:
        section_title("Recent activity")
        list_items(OVERVIEW["recent_activity"], title_key="text", meta_key="time")

    section_title("Agent shortcuts")
    st.caption("Jump to any agent workspace without leaving the demo.")
    shortcut_ids = [pid for pid in PAGE_META if pid != "overview"]
    cols = st.columns(len(shortcut_ids))
    for col, page_id in zip(cols, shortcut_ids):
        with col:
            label = PAGE_META[page_id]["label"]
            if st.button(label, key=f"shortcut_{page_id}", width="stretch", type="secondary"):
                st.session_state.active_page = page_id
                st.rerun()
