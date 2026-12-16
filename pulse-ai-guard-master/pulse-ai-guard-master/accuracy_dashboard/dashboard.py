"""
Fault Accuracy Dashboard — Pulse AI Guard

Run with:
    uvicorn accuracy_dashboard.dashboard:app --reload --port 8000
Then open: http://localhost:8000/accuracy-tab/device
"""

from fastapi import FastAPI
from fastapi.responses import HTMLResponse, RedirectResponse

from accuracy_dashboard.accuracy_service  import get_top10_data, get_device_detail_data
from accuracy_dashboard.accuracy_renderer import render_accuracy_tab, render_accuracy_body

app = FastAPI()

_VALID_ENVS = {"staging", "production"}


def _clean_env(env: str) -> str:
    return env if env in _VALID_ENVS else "staging"


def _load_data(device_id: str | None, date_from: str, date_to: str, env: str) -> dict:
    env = _clean_env(env)
    if device_id and device_id.strip():
        return get_device_detail_data(device_id, date_from=date_from, date_to=date_to, env=env)
    return get_top10_data(date_from=date_from, date_to=date_to, env=env)


@app.get("/")
async def root():
    return RedirectResponse(url="/accuracy-tab/device")


@app.get("/accuracy-tab/device", response_class=HTMLResponse)
async def accuracy_device(
    device_id: str | None = None,
    date_from: str = "",
    date_to: str = "",
    env: str = "staging",
):
    data = _load_data(device_id, date_from, date_to, env)
    return HTMLResponse(render_accuracy_tab(data))


@app.get("/accuracy-tab/device/fragment", response_class=HTMLResponse)
async def accuracy_device_fragment(
    device_id: str | None = None,
    date_from: str = "",
    date_to: str = "",
    env: str = "staging",
):
    """Body-only fragment used by the environment toggle to swap content without a full page reload."""
    data = _load_data(device_id, date_from, date_to, env)
    return HTMLResponse(render_accuracy_body(data))
