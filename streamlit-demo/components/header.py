"""Top header: page title, project selector, search, notification (visual demo)."""

from __future__ import annotations

import streamlit as st

from data.sample_data import PROJECTS


def render_header(page_title: str, subtitle: str = "") -> str:
    """Render the top header and return the selected project name."""
    sub = subtitle or "BuildFlow AI · Construction & Real Estate Multi-Agent Demo"

    left, mid, right = st.columns([3.2, 2.2, 2.6], vertical_alignment="bottom")

    with left:
        st.markdown(
            f"""
            <div class="bf-page-header" style="margin-bottom:0;border:none;box-shadow:none;padding:0;">
              <h1>{page_title}</h1>
              <p class="bf-subtitle">{sub}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )

    with mid:
        if "selected_project" not in st.session_state:
            st.session_state.selected_project = PROJECTS[0]
        project = st.selectbox(
            "Project",
            PROJECTS,
            index=PROJECTS.index(st.session_state.selected_project)
            if st.session_state.selected_project in PROJECTS
            else 0,
            key="header_project_select",
            help="Sample project selector for the demo.",
        )
        st.session_state.selected_project = project

    with right:
        c1, c2 = st.columns([4, 1], vertical_alignment="bottom")
        with c1:
            st.text_input(
                "Search",
                placeholder="Search (demo only)",
                disabled=True,
                key="header_search",
                label_visibility="collapsed",
            )
        with c2:
            st.button("🔔", disabled=True, help="Notifications — visual demo only", width="stretch")

    st.markdown(
        '<div style="height:1px;background:#D6DEE6;margin:0.35rem 0 1rem 0;"></div>',
        unsafe_allow_html=True,
    )
    return st.session_state.selected_project
