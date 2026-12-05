"""Demo-only button interactions with visible sample feedback."""

from __future__ import annotations

import time

import streamlit as st

from data.sample_data import DEMO_OUTPUTS


def _show_output(key: str, text: str) -> None:
    st.session_state[key] = text


def render_demo_output(state_key: str) -> None:
    text = st.session_state.get(state_key)
    if not text:
        return
    st.markdown(
        f"""
        <div class="bf-demo-output">
          <strong>Demo response</strong>
          <p style="margin:0.35rem 0 0 0;color:#5A6B7D;">{text}</p>
        </div>
        """,
        unsafe_allow_html=True,
    )


def upload_demo(label: str = "Upload", state_key: str = "demo_upload_msg", accept: list[str] | None = None) -> None:
    """UI-only upload with success feedback."""
    uploaded = st.file_uploader(
        label,
        type=accept or ["pdf", "png", "jpg", "jpeg", "dwg", "docx"],
        help="UI only — files are not stored or processed.",
        key=f"uploader_{state_key}",
    )
    col1, col2 = st.columns([1, 3])
    with col1:
        clicked = st.button("Confirm upload", type="primary", key=f"btn_{state_key}", width="stretch")
    if clicked:
        if uploaded is None:
            st.warning("Choose a file first to simulate an upload.")
        else:
            msg = f"{DEMO_OUTPUTS['upload_received']} Selected: {uploaded.name}"
            _show_output(state_key, msg)
            st.toast("Upload received (demo)", icon="✅")
    render_demo_output(state_key)


def analyse_demo(button_label: str, output_key: str, sample_text: str, delay: float = 0.8) -> None:
    if st.button(button_label, type="primary", key=f"analyse_{output_key}"):
        with st.spinner("Running demo analysis…"):
            time.sleep(delay)
        _show_output(output_key, sample_text)
        st.toast("Analysis complete (sample)", icon="✅")
    render_demo_output(output_key)


def generate_report_demo(output_key: str = "demo_report_msg") -> None:
    if st.button("Generate Report", type="primary", key=f"report_{output_key}"):
        with st.spinner("Generating sample report…"):
            time.sleep(0.9)
        _show_output(output_key, DEMO_OUTPUTS["generate_report"])
        st.toast("Sample report ready", icon="📄")
    render_demo_output(output_key)


def run_test_demo(output_key: str = "demo_test_msg") -> None:
    if st.button("Run Test", type="primary", key=f"test_{output_key}"):
        with st.spinner("Running sample tests…"):
            time.sleep(1.0)
        _show_output(output_key, DEMO_OUTPUTS["run_test"])
        st.toast("Test run finished (sample)", icon="🧪")
    render_demo_output(output_key)
