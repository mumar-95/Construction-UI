"""BuildFlow AI — Streamlit front-end demo shell."""

from __future__ import annotations

from pathlib import Path

import streamlit as st

from navigation import NAV_ORDER, PAGE_META
from views import PAGE_RENDERERS

ROOT = Path(__file__).resolve().parent
LOGO_PATH = ROOT / "assets" / "logo.svg"
THEME_PATH = ROOT / "styles" / "theme.css"


def inject_theme() -> None:
    css = THEME_PATH.read_text(encoding="utf-8")
    st.markdown(f"<style>{css}</style>", unsafe_allow_html=True)


def render_sidebar() -> None:
    with st.sidebar:
        if LOGO_PATH.exists():
            st.image(str(LOGO_PATH), width="stretch")
        else:
            st.markdown("### BuildFlow AI")
        st.caption("Construction multi-agent demo")
        st.markdown("")

        if "active_page" not in st.session_state:
            st.session_state.active_page = "overview"

        for page_id in NAV_ORDER:
            label = PAGE_META[page_id]["label"]
            is_active = st.session_state.active_page == page_id
            if st.button(
                label,
                key=f"nav_{page_id}",
                type="primary" if is_active else "secondary",
                width="stretch",
            ):
                st.session_state.active_page = page_id
                st.rerun()

        st.markdown("---")
        st.caption("Sample UI only · No live AI or integrations")


def main() -> None:
    st.set_page_config(
        page_title="BuildFlow AI",
        page_icon="🏗️",
        layout="wide",
        initial_sidebar_state="expanded",
    )
    inject_theme()
    render_sidebar()

    page_id = st.session_state.get("active_page", "overview")
    renderer = PAGE_RENDERERS.get(page_id, PAGE_RENDERERS["overview"])
    renderer()


if __name__ == "__main__":
    main()
