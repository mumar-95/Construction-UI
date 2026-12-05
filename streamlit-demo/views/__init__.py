"""Page views for the BuildFlow AI demo."""

from navigation import NAV_ORDER, PAGE_META
from views.architecture import render as architecture
from views.construction import render as construction
from views.legal import render as legal
from views.market import render as market
from views.overview import render as overview
from views.testing import render as testing

PAGE_RENDERERS = {
    "overview": overview,
    "legal": legal,
    "market": market,
    "architecture": architecture,
    "construction": construction,
    "testing": testing,
}

__all__ = [
    "NAV_ORDER",
    "PAGE_META",
    "PAGE_RENDERERS",
]
