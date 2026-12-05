"""Metric cards, status badges, and shared HTML helpers."""

from __future__ import annotations

import streamlit as st

STATUS_CLASS = {
    "Pending": "bf-badge-pending",
    "In Progress": "bf-badge-progress",
    "Completed": "bf-badge-completed",
    "Pass": "bf-badge-pass",
    "Fail": "bf-badge-fail",
    "Active": "bf-badge-completed",
    "Onboarding": "bf-badge-progress",
    "Healthy": "bf-badge-completed",
    "Low": "bf-badge-pending",
}


def sample_banner(message: str | None = None) -> None:
    text = message or (
        "Sample / illustrative data — results shown here are for client demonstration only "
        "and are not live AI, legal, market, or site outputs."
    )
    st.markdown(f'<div class="bf-sample-banner">{text}</div>', unsafe_allow_html=True)


def status_badge(status: str) -> str:
    css = STATUS_CLASS.get(status, "bf-badge-info")
    return f'<span class="bf-badge {css}">{status}</span>'


def metric_card(label: str, value: str, hint: str = "") -> None:
    hint_html = f'<p>{hint}</p>' if hint else ""
    st.markdown(
        f"""
        <div class="bf-card">
          <div class="bf-metric-label">{label}</div>
          <div class="bf-metric-value">{value}</div>
          {hint_html}
        </div>
        """,
        unsafe_allow_html=True,
    )


def info_card(title: str, body: str, status: str | None = None) -> None:
    badge = f" {status_badge(status)}" if status else ""
    st.markdown(
        f"""
        <div class="bf-card">
          <h4>{title}{badge}</h4>
          <p>{body}</p>
        </div>
        """,
        unsafe_allow_html=True,
    )


def progress_bar(pct: int, label: str | None = None) -> None:
    pct = max(0, min(100, int(pct)))
    label_html = f'<div class="bf-muted" style="margin-bottom:0.25rem;">{label} — {pct}%</div>' if label else ""
    st.markdown(
        f"""
        {label_html}
        <div class="bf-progress-wrap">
          <div class="bf-progress-bar" style="width:{pct}%;"></div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def section_title(text: str) -> None:
    st.markdown(f'<div class="bf-section-title">{text}</div>', unsafe_allow_html=True)


def list_items(items: list[dict], title_key: str = "title", meta_key: str = "time") -> None:
    rows = []
    for item in items:
        left = item.get(title_key) or item.get("text", "")
        right = item.get(meta_key, "")
        status = item.get("status")
        badge = f" {status_badge(status)}" if status else ""
        owner = item.get("owner")
        owner_html = f'<div class="bf-muted">{owner}</div>' if owner else ""
        rows.append(
            f"""
            <div class="bf-list-item">
              <div>{left}{badge}{owner_html}</div>
              <div class="bf-muted">{right}</div>
            </div>
            """
        )
    st.markdown(
        f'<div class="bf-card">{"".join(rows)}</div>',
        unsafe_allow_html=True,
    )
