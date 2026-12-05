"""Market & Sales Agent — filters, property comps, profitability, promotion."""

from __future__ import annotations

import streamlit as st

from components.cards import info_card, metric_card, sample_banner, section_title, status_badge
from components.demo_actions import analyse_demo, generate_report_demo
from components.header import render_header
from data.sample_data import DEMO_OUTPUTS, MARKET


def render() -> None:
    project = render_header("Market & Sales Agent", "Market rates, comps and profitability (sample)")
    sample_banner(f"Market & Sales sample workspace for {project}")

    section_title("Market-rate filters")
    f1, f2, f3 = st.columns(3)
    with f1:
        unit = st.selectbox(
            "Unit type",
            MARKET["filters"]["unit_type"],
            index=MARKET["filters"]["unit_type"].index(MARKET["filters"]["default_unit"]),
        )
    with f2:
        min_rate = st.number_input(
            "Min rate (₹ / sq.ft)",
            min_value=1000,
            max_value=20000,
            value=MARKET["filters"]["min_rate"],
            step=100,
        )
    with f3:
        max_rate = st.number_input(
            "Max rate (₹ / sq.ft)",
            min_value=1000,
            max_value=20000,
            value=MARKET["filters"]["max_rate"],
            step=100,
        )
    st.caption(f"Filters applied (demo): {unit} · ₹{min_rate:,}–₹{max_rate:,} / sq.ft")

    c1, c2 = st.columns([1, 1])
    with c1:
        analyse_demo(
            "Analyse",
            output_key="market_analyse_msg",
            sample_text=DEMO_OUTPUTS["analyse_market"],
        )
    with c2:
        generate_report_demo(output_key="market_report_msg")

    section_title("Sample property comparison")
    cols = st.columns(3)
    for col, prop in zip(cols, MARKET["properties"]):
        with col:
            st.markdown(
                f"""
                <div class="bf-card">
                  <h4>{prop["name"]} {status_badge(prop["status"])}</h4>
                  <div class="bf-metric-value" style="font-size:1.25rem;">{prop["rate"]}</div>
                  <p>Indicative yield: <strong>{prop["yield_pct"]}</strong></p>
                  <p>{prop["note"]}</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

    section_title("Profitability & promotion")
    p = MARKET["profitability"]
    m1, m2, m3 = st.columns(3)
    with m1:
        metric_card("Gross margin", p["gross_margin"], "Sample margin")
    with m2:
        metric_card("Absorption", p["absorption"], "Sample demand")
    with m3:
        info_card("Promotion status", p["promo_status"], status="In Progress")

    if st.button("← Back to Overview", key="market_back"):
        st.session_state.active_page = "overview"
        st.rerun()
