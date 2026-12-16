"""
Renders the Fault Accuracy Dashboard.
Supports two views: "top10" (landing) and "device" (detail after search).
"""

import pathlib

TEMPLATE = (pathlib.Path(__file__).resolve().parent / "templates" / "accuracy_tab.html").read_text()

_TOP10_COLS = [
    ("Device ID",       "device_id",       None),
    ("Total Faults",    "total_faults",    "total"),
    ("Reviewed",        "reviewed",        "reviewed"),
    ("Correct Faults",  "correct_faults",  "correct"),
    ("False Positives", "false_positives", "fp"),
    ("Pending Review",  "pending_review",  "pending"),
    ("Accuracy %",      "accuracy_pct",    "hit"),
]


def _fmt_rate(val) -> str:
    if val is None:
        return "N/A"
    return f"{float(val):.1f}%"


def _acc_badge(raw) -> str:
    if raw is None:
        return '<span class="acc-badge acc-na">— N/A</span>'
    v = float(raw)
    if v >= 70:
        return f'<span class="acc-badge acc-good">● {v:.1f}%</span>'
    if v >= 40:
        return f'<span class="acc-badge acc-warn">▲ {v:.1f}%</span>'
    return f'<span class="acc-badge acc-bad">▼ {v:.1f}%</span>'


def _build_env_toggle(env: str) -> str:
    return f"""
<div class="env-toggle" id="env-toggle" data-env="{env}">
  <button type="button" class="env-btn{' env-btn-active' if env == 'staging' else ''}" data-env-value="staging" onclick="switchEnv('staging')">Staging</button>
  <button type="button" class="env-btn{' env-btn-active' if env == 'production' else ''}" data-env-value="production" onclick="switchEnv('production')">Production</button>
</div>"""


def _build_search_box(prefilled: str = "", date_from: str = "", date_to: str = "", env: str = "staging") -> str:
    back = f"<a href='/accuracy-tab/device?env={env}' class='back-link'>← Back to all devices</a>" if prefilled else ""
    spinner = "<span class='search-spinner' id='search-spinner'></span>"
    clear_href = f"/accuracy-tab/device?env={env}" if env != "staging" else "/"
    has_dates = bool(date_from or date_to)
    # Panel open state: open if dates are active (so user sees their applied filter)
    panel_style = "" if has_dates else 'style="display:none"'
    # Active filter chip shown below search bar
    chip = ""
    if has_dates:
        parts = []
        if date_from:
            parts.append(f"From {date_from}")
        if date_to:
            parts.append(f"To {date_to}")
        chip = f'<div class="date-chip">📅 {" · ".join(parts)} <a href="{clear_href}" class="chip-clear">✕ Clear filter</a></div>'
    return f"""
{back}
<div class="search-wrap">
  <form class="search-form" method="get" action="/accuracy-tab/device"
        onsubmit="document.getElementById('search-spinner').style.display='inline-block'">
    <input type="hidden" name="env" value="{env}">
    <div class="search-inner">
      <svg class="search-icon" viewBox="0 0 20 20" fill="none">
        <circle cx="8.5" cy="8.5" r="5.5" stroke="#9ca3af" stroke-width="1.8"/>
        <path d="M13.5 13.5L17 17" stroke="#9ca3af" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      <input type="text" name="device_id" value="{prefilled}"
             placeholder="Search by Device ID (e.g. P53059)" class="search-input"
             autocomplete="off">
      {spinner}
      <button type="button" class="filter-toggle-btn{'  filter-active' if has_dates else ''}"
              onclick="toggleDatePanel(this)">
        <svg viewBox="0 0 20 20" fill="none" width="14" height="14" style="vertical-align:-2px;margin-right:5px">
          <path d="M3 5h14M6 10h8M9 15h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>Filter{'  ●' if has_dates else ''}
      </button>
      <button type="submit" class="search-btn">Search</button>
      {f"<a href='{clear_href}' class='clear-btn'>✕ Clear</a>" if (prefilled or has_dates) else ""}
    </div>
    <div class="date-panel" id="date-panel" {panel_style}>
      <label class="date-label">From
        <input type="date" name="date_from" value="{date_from}" class="date-input">
      </label>
      <label class="date-label">To
        <input type="date" name="date_to" value="{date_to}" class="date-input">
      </label>
    </div>
    {chip}
  </form>
</div>
<script>
function toggleDatePanel(btn) {{
  var panel = document.getElementById('date-panel');
  var open = panel.style.display !== 'none';
  panel.style.display = open ? 'none' : 'flex';
  btn.classList.toggle('filter-panel-open', !open);
}}
</script>"""


def _build_kpi_cards(rows: list[dict]) -> str:
    if not rows:
        return ""
    total_devices  = len(rows)
    total_faults   = sum(r.get("total_faults", 0) or 0 for r in rows)
    total_reviewed = sum(r.get("reviewed", 0) or 0 for r in rows)
    total_correct  = sum(r.get("correct_faults", 0) or 0 for r in rows)
    total_fp       = sum(r.get("false_positives", 0) or 0 for r in rows)
    total_pending  = sum(r.get("pending_review", 0) or 0 for r in rows)
    overall_acc    = f"{total_correct / total_reviewed * 100:.1f}%" if total_reviewed else "N/A"

    items = [
        ("🖥",  str(total_devices),  "Devices Monitored",  "kpi-devices"),
        ("⚡",  f"{total_faults:,}", "Total Faults",        "kpi-total"),
        ("✓",   f"{total_reviewed:,}","Reviewed",           "kpi-reviewed"),
        ("✅",  f"{total_correct:,}", "Correct Faults",     "kpi-correct"),
        ("✗",   f"{total_fp:,}",     "False Positives",     "kpi-fp"),
        ("⏳",  f"{total_pending:,}", "Pending Review",     "kpi-pending"),
        ("📊",  overall_acc,          "Overall Accuracy",   "kpi-accuracy"),
    ]

    cards = ""
    for icon, value, label, css in items:
        cards += f"""
<div class="kpi-card {css}">
  <div class="kpi-icon">{icon}</div>
  <div class="kpi-value">{value}</div>
  <div class="kpi-label">{label}</div>
</div>"""
    return f'<div class="kpi-grid">{cards}</div>'



def _build_top10_table(rows: list[dict], date_from: str = "", date_to: str = "", env: str = "staging") -> str:
    if not rows:
        return """
<div class="empty-state">
  <div class="empty-icon">📭</div>
  <div class="empty-title">No fault records found</div>
  <div class="empty-sub">Connect to the database or wait for faults to be generated.</div>
</div>"""

    header = "".join(
        f'<th data-col="{i}">{col[0]} <span class="sort-icon">↕</span></th>'
        for i, col in enumerate(_TOP10_COLS)
    )
    date_qs = ""
    if date_from:
        date_qs += f"&date_from={date_from}"
    if date_to:
        date_qs += f"&date_to={date_to}"
    body = ""
    for row in rows:
        device = row.get("device_id") or ""
        device_href = f"/accuracy-tab/device?device_id={device}&env={env}{date_qs}"
        cells = ""
        for _, key, css in _TOP10_COLS:
            raw = row.get(key)
            if key == "device_id":
                cells += f'<td><a class="device-link" href="{device_href}">{device or "—"}</a></td>'
            elif key == "accuracy_pct":
                cells += f"<td>{_acc_badge(raw)}</td>"
            else:
                cells += f'<td><span class="count {css or ""}">{raw if raw is not None else "—"}</span></td>'
        body += f'<tr class="clickable-row" onclick="window.location=\'{device_href}\'">{cells}</tr>'

    return f"""
<div class="table-scroll-wrap">
  <table class="faults-table" id="top10-table">
    <thead><tr>{header}</tr></thead>
    <tbody>{body}</tbody>
  </table>
</div>"""


def _build_device_detail(summary: dict | None, device_id: str) -> str:
    if summary is None:
        return f"""
<div class="device-not-found">
  <div class="empty-state">
    <div class="empty-icon">🔍</div>
    <div class="empty-title">Device not found</div>
    <div class="empty-sub">No faults recorded for <strong>{device_id}</strong>. Check the Device ID and try again.</div>
  </div>
</div>"""

    raw_acc = summary.get("accuracy_pct")
    acc = _fmt_rate(raw_acc)
    if raw_acc is not None:
        v = float(raw_acc)
        acc_color = "#15803d" if v >= 70 else ("#c2410c" if v < 40 else "#b45309")
    else:
        acc_color = "#555"

    metrics = [
        ("⚡", summary.get("total_faults", 0),    "Total Faults",    "kpi-total"),
        ("✓",  summary.get("reviewed", 0),         "Reviewed",        "kpi-reviewed"),
        ("✅", summary.get("correct_faults", 0),   "Correct Faults",  "kpi-correct"),
        ("✗",  summary.get("false_positives", 0),  "False Positives", "kpi-fp"),
        ("⏳", summary.get("pending_review", 0),   "Pending Review",  "kpi-pending"),
    ]

    cards = ""
    for icon, value, label, css in metrics:
        cards += f"""
<div class="kpi-card {css}">
  <div class="kpi-icon">{icon}</div>
  <div class="kpi-value">{value}</div>
  <div class="kpi-label">{label}</div>
</div>"""

    cards += f"""
<div class="kpi-card kpi-accuracy" style="flex:2 1 220px">
  <div class="kpi-icon">📊</div>
  <div class="kpi-value" style="color:{acc_color}">{acc}</div>
  <div class="kpi-label">Accuracy / Hit Rate</div>
</div>"""

    return f"""
<div class="device-hero">
  <div class="device-hero-id">Device <span>{device_id}</span></div>
  <div class="device-hero-sub">All-time fault accuracy overview</div>
</div>
<div class="kpi-grid">{cards}</div>"""


def _build_feedback_list(feedback: list[dict]) -> str:
    if not feedback:
        return """
<div class="empty-state">
  <div class="empty-icon">💬</div>
  <div class="empty-title">No technician feedback yet</div>
  <div class="empty-sub">Feedback will appear here once technicians review and annotate faults.</div>
</div>"""

    items = ""
    for entry in feedback:
        correct  = entry.get("is_correct")
        resolved = entry.get("is_resolved")
        badge_cls = "badge-correct" if correct else "badge-fp"
        badge_txt = "Correct" if correct else "False Positive"
        res_badge = '<span class="badge badge-resolved">✓ Resolved</span>' if resolved else ""
        created   = str(entry.get("created_at", ""))[:19].replace("T", " ")
        text      = entry.get("feedback", "")
        items += f"""
<li class="feedback-item">
  <div class="feedback-meta">
    <span class="feedback-date">🕐 {created}</span>
    <span class="badge {badge_cls}">{badge_txt}</span>
    {res_badge}
  </div>
  <div class="feedback-text">{text}</div>
</li>"""

    return f'<ul class="feedback-list">{items}</ul>'


def _render_sections(data: dict) -> dict:
    """Builds the replaceable section strings shared by the full page and the AJAX fragment."""
    view      = data.get("view")
    env       = data.get("env", "staging")
    date_from = data.get("date_from", "")
    date_to   = data.get("date_to", "")

    if view == "top10":
        rows   = data.get("top10", [])
        date_label = ""
        if date_from or date_to:
            parts = []
            if date_from:
                parts.append(f"from {date_from}")
            if date_to:
                parts.append(f"to {date_to}")
            date_label = f" ({', '.join(parts)})"
        banner = (
            f'<div class="banner success">● Showing {len(rows)} device(s) ranked by total fault count{date_label}</div>'
            if rows else
            '<div class="banner warning">⚠ No devices found for the selected filters — try a wider date range or clear the filter.</div>'
        )
        return {
            "banner":          banner,
            "search_box":      _build_search_box(date_from=date_from, date_to=date_to, env=env),
            "kpi_cards":       _build_kpi_cards(rows),
            "analytics_strip": "",
            "top10_section":   f'<div class="section-header"><h2>All Devices</h2><span class="section-sub">Ranked by total faults · click any row to drill in</span></div><div class="table-wrap">{_build_top10_table(rows, date_from=date_from, date_to=date_to, env=env)}</div>',
            "device_section":  "",
        }

    # view == "device"
    device_id = data.get("device_id", "")
    summary   = data.get("summary")
    feedback  = data.get("feedback", [])
    return {
        "banner":          "",
        "search_box":      _build_search_box(device_id, date_from=date_from, date_to=date_to, env=env),
        "kpi_cards":       "",
        "analytics_strip": "",
        "top10_section":   "",
        "device_section":  (
            _build_device_detail(summary, device_id)
            + '<div class="section-header" style="margin-top:32px"><h2>Recent Technician Feedback</h2><span class="section-sub">Last 10 reviewed faults with technician comments</span></div>'
            + '<div class="feedback-wrap">' + _build_feedback_list(feedback) + "</div>"
        ),
    }


def render_accuracy_body(data: dict) -> str:
    """Renders just the swappable body content (search box + results), used by the AJAX env switch."""
    sections = _render_sections(data)
    return (
        sections["search_box"]
        + sections["banner"]
        + sections["kpi_cards"]
        + sections["top10_section"]
        + sections["device_section"]
    )


def render_accuracy_tab(data: dict) -> str:
    env = data.get("env", "staging")
    sections = _render_sections(data)
    return (
        TEMPLATE
        .replace("{{env_toggle}}",      _build_env_toggle(env))
        .replace("{{banner}}",          sections["banner"])
        .replace("{{search_box}}",      sections["search_box"])
        .replace("{{kpi_cards}}",       sections["kpi_cards"])
        .replace("{{analytics_strip}}", sections["analytics_strip"])
        .replace("{{top10_section}}",   sections["top10_section"])
        .replace("{{device_section}}",  sections["device_section"])
    )
