"""
Lumen mock data.
In-memory state used by every endpoint — survives across requests
but resets when the server restarts. Perfect for prototyping.
"""

from datetime import datetime, timedelta
from typing import Any
import random

# ---------------------------------------------------------------------------
# Companies (workspaces) — what the admin manages
# ---------------------------------------------------------------------------

COMPANIES: list[dict[str, Any]] = [
    {"id": "wsp_acme", "name": "Acme Corp",        "avatar": "A", "color": 1, "owner": "diane.reyes@acme.com",           "plan": "Team",       "status": "active",    "users": 12, "sources": 5,  "usage": 84, "mrr": 2880,  "renews": "2026-06-18", "created": "2025-03-18"},
    {"id": "wsp_glbx", "name": "Globex Inc",       "avatar": "G", "color": 2, "owner": "eliot@globex.com",                "plan": "Enterprise", "status": "active",    "users": 38, "sources": 12, "usage": 62, "mrr": 14800, "renews": "2026-12-01", "created": "2024-11-02"},
    {"id": "wsp_init", "name": "Initech",          "avatar": "I", "color": 3, "owner": "bill.lumbergh@initech.com",       "plan": "Team",       "status": "past_due",  "users": 8,  "sources": 3,  "usage": 38, "mrr": 1920,  "renews": "2026-05-22", "created": "2025-08-22"},
    {"id": "wsp_umbr", "name": "Umbrella",         "avatar": "U", "color": 4, "owner": "wesker@umbrella.com",             "plan": "Enterprise", "status": "active",    "users": 22, "sources": 8,  "usage": 92, "mrr": 9600,  "renews": "2026-08-15", "created": "2025-02-15"},
    {"id": "wsp_strk", "name": "Stark Industries", "avatar": "S", "color": 5, "owner": "pepper@stark.com",                "plan": "Team",       "status": "active",    "users": 14, "sources": 6,  "usage": 71, "mrr": 3360,  "renews": "2026-07-04", "created": "2025-04-04"},
    {"id": "wsp_hool", "name": "Hooli",            "avatar": "H", "color": 2, "owner": "gavin@hooli.xyz",                 "plan": "Starter",    "status": "trial",     "users": 3,  "sources": 1,  "usage": 22, "mrr": 0,     "renews": "2026-06-04", "created": "2026-05-20"},
    {"id": "wsp_pipr", "name": "Pied Piper",       "avatar": "P", "color": 1, "owner": "richard@piedpiper.com",           "plan": "Team",       "status": "active",    "users": 6,  "sources": 2,  "usage": 54, "mrr": 1440,  "renews": "2026-09-12", "created": "2025-09-12"},
    {"id": "wsp_wonk", "name": "Wonka Industries", "avatar": "W", "color": 3, "owner": "willy@wonka.com",                 "plan": "Team",       "status": "paused",    "users": 9,  "sources": 4,  "usage": 0,  "mrr": 2160,  "renews": "2026-07-30", "created": "2025-07-30"},
    {"id": "wsp_soyl", "name": "Soylent Corp",     "avatar": "S", "color": 4, "owner": "admin@soylent.com",               "plan": "Starter",    "status": "cancelled", "users": 4,  "sources": 1,  "usage": 0,  "mrr": 0,     "renews": "—",         "created": "2025-01-10"},
    {"id": "wsp_dund", "name": "Dunder Mifflin",   "avatar": "D", "color": 5, "owner": "michael@dundermifflin.com",       "plan": "Team",       "status": "active",    "users": 18, "sources": 4,  "usage": 48, "mrr": 4320,  "renews": "2026-11-09", "created": "2024-11-09"},
    {"id": "wsp_nova", "name": "Novastack",        "avatar": "N", "color": 2, "owner": "jihad@novastack.io",              "plan": "Enterprise", "status": "active",    "users": 28, "sources": 9,  "usage": 88, "mrr": 11200, "renews": "2027-02-14", "created": "2025-02-14"},
    {"id": "wsp_cyrn", "name": "Cyberdyne",        "avatar": "C", "color": 4, "owner": "miles@cyberdyne.net",             "plan": "Enterprise", "status": "active",    "users": 42, "sources": 16, "usage": 74, "mrr": 16800, "renews": "2026-10-22", "created": "2024-10-22"},
]


# ---------------------------------------------------------------------------
# Users (members of workspaces)
# ---------------------------------------------------------------------------

USERS: list[dict[str, Any]] = [
    {"id": "u_001", "name": "Diane Reyes",       "email": "diane.reyes@acme.com",       "workspace_id": "wsp_acme", "role": "Owner",  "status": "active",    "last_seen": "2m ago",    "mfa": True,  "color": 1, "avatar": "D"},
    {"id": "u_002", "name": "Marco Diaz",        "email": "marco@acme.com",             "workspace_id": "wsp_acme", "role": "Admin",  "status": "active",    "last_seen": "28m ago",   "mfa": True,  "color": 2, "avatar": "M"},
    {"id": "u_003", "name": "Eliot Anderson",    "email": "eliot@globex.com",           "workspace_id": "wsp_glbx", "role": "Owner",  "status": "active",    "last_seen": "1h ago",    "mfa": True,  "color": 2, "avatar": "E"},
    {"id": "u_004", "name": "Bill Lumbergh",     "email": "bill.lumbergh@initech.com",  "workspace_id": "wsp_init", "role": "Owner",  "status": "active",    "last_seen": "3h ago",    "mfa": False, "color": 3, "avatar": "B"},
    {"id": "u_005", "name": "Pepper Potts",      "email": "pepper@stark.com",           "workspace_id": "wsp_strk", "role": "Owner",  "status": "active",    "last_seen": "5m ago",    "mfa": True,  "color": 5, "avatar": "P"},
    {"id": "u_006", "name": "Wesker A.",         "email": "wesker@umbrella.com",        "workspace_id": "wsp_umbr", "role": "Owner",  "status": "active",    "last_seen": "4h ago",    "mfa": True,  "color": 4, "avatar": "W"},
    {"id": "u_007", "name": "Richard Hendricks", "email": "richard@piedpiper.com",      "workspace_id": "wsp_pipr", "role": "Owner",  "status": "active",    "last_seen": "1d ago",    "mfa": True,  "color": 1, "avatar": "R"},
    {"id": "u_008", "name": "Gavin Belson",      "email": "gavin@hooli.xyz",            "workspace_id": "wsp_hool", "role": "Owner",  "status": "active",    "last_seen": "just now",  "mfa": False, "color": 2, "avatar": "G"},
    {"id": "u_009", "name": "Sara Olin",         "email": "sara@acme.com",              "workspace_id": "wsp_acme", "role": "Editor", "status": "invited",   "last_seen": "never",     "mfa": False, "color": 5, "avatar": "S"},
    {"id": "u_010", "name": "Aisha Kahn",        "email": "aisha@acme.com",             "workspace_id": "wsp_acme", "role": "Editor", "status": "active",    "last_seen": "3h ago",    "mfa": True,  "color": 3, "avatar": "A"},
    {"id": "u_011", "name": "Liam Park",         "email": "liam@acme.com",              "workspace_id": "wsp_acme", "role": "Viewer", "status": "active",    "last_seen": "1d ago",    "mfa": True,  "color": 4, "avatar": "L"},
    {"id": "u_012", "name": "Michael Scott",     "email": "michael@dundermifflin.com",  "workspace_id": "wsp_dund", "role": "Owner",  "status": "active",    "last_seen": "2h ago",    "mfa": True,  "color": 5, "avatar": "M"},
    {"id": "u_013", "name": "Willy Wonka",       "email": "willy@wonka.com",            "workspace_id": "wsp_wonk", "role": "Owner",  "status": "suspended", "last_seen": "14d ago",   "mfa": True,  "color": 3, "avatar": "W"},
]


# ---------------------------------------------------------------------------
# Lumen team staff (the people with admin console access)
# ---------------------------------------------------------------------------

STAFF: list[dict[str, Any]] = [
    {"id": "s_001", "name": "Jihad C.",   "email": "jihad@lumen.ai",  "role": "Superadmin", "last_sign_in": "now",     "mfa": True,  "access": "Full",               "color": 3, "avatar": "J"},
    {"id": "s_002", "name": "Marco Diaz", "email": "marco@lumen.ai",  "role": "Admin",      "last_sign_in": "12m ago", "mfa": True,  "access": "Customers, Billing", "color": 2, "avatar": "M"},
    {"id": "s_003", "name": "Aisha Kahn", "email": "aisha@lumen.ai",  "role": "Support",    "last_sign_in": "28m ago", "mfa": True,  "access": "Customers",          "color": 4, "avatar": "A"},
    {"id": "s_004", "name": "Noor R.",    "email": "noor@lumen.ai",   "role": "Engineer",   "last_sign_in": "2h ago",  "mfa": False, "access": "Read-only",          "color": 5, "avatar": "N"},
]


# ---------------------------------------------------------------------------
# Audit log entries
# ---------------------------------------------------------------------------

AUDIT_LOG: list[dict[str, Any]] = [
    {"id": "a_001", "when": "just now", "actor": "Jihad C.", "action": "paused",            "target": "Initech",                       "reason": "payment-pending",     "ip": "10.4.2.18"},
    {"id": "a_002", "when": "38m ago",  "actor": "Marco",    "action": "upgraded plan",     "target": "Acme Corp · Team → Enterprise", "reason": "customer-request",    "ip": "10.4.2.42"},
    {"id": "a_003", "when": "2h ago",   "actor": "Aisha",    "action": "cancelled",         "target": "Soylent Corp",                  "reason": "customer-request",    "ip": "10.4.2.18"},
    {"id": "a_004", "when": "4h ago",   "actor": "Marco",    "action": "created",           "target": "Hooli (trial)",                 "reason": "manual onboarding",   "ip": "10.4.2.42"},
    {"id": "a_005", "when": "6h ago",   "actor": "System",   "action": "resumed",           "target": "Wonka Industries",              "reason": "payment-received",    "ip": "system"},
    {"id": "a_006", "when": "8h ago",   "actor": "Aisha",    "action": "reset password",    "target": "eliot@globex.com",              "reason": "support-ticket-2841", "ip": "10.4.2.18"},
    {"id": "a_007", "when": "1d ago",   "actor": "Jihad C.", "action": "impersonated",      "target": "Acme Corp",                     "reason": "debug-issue-4129",    "ip": "10.4.2.18"},
    {"id": "a_008", "when": "1d ago",   "actor": "Marco",    "action": "invited staff",     "target": "noor@lumen.ai",                 "reason": "—",                   "ip": "10.4.2.42"},
    {"id": "a_009", "when": "2d ago",   "actor": "System",   "action": "auto-suspended",    "target": "user willy@wonka.com",          "reason": "failed-login-x5",     "ip": "system"},
    {"id": "a_010", "when": "2d ago",   "actor": "Aisha",    "action": "refunded",          "target": "Globex Inc · $1,480",           "reason": "overcharge-correction","ip": "10.4.2.18"},
]


# ---------------------------------------------------------------------------
# Boards (dashboards)
# ---------------------------------------------------------------------------

BOARDS: list[dict[str, Any]] = [
    {"id": "brd_revenue",   "name": "Revenue overview",  "owner": "Diane Reyes", "widgets": 14, "last_refresh": "2h ago", "viewers": 38, "views_7d": 142, "certified": True,  "live": True,  "sensitivity": "Internal"},
    {"id": "brd_marketing", "name": "Marketing funnel",  "owner": "Marco Diaz",  "widgets": 8,  "last_refresh": "5h ago", "viewers": 12, "views_7d": 88,  "certified": False, "live": True,  "sensitivity": "Internal"},
    {"id": "brd_customer",  "name": "Customer health",   "owner": "Aisha Kahn",  "widgets": 11, "last_refresh": "1d ago", "viewers": 14, "views_7d": 56,  "certified": True,  "live": True,  "sensitivity": "Confidential"},
    {"id": "brd_cohort",    "name": "Cohort retention",  "owner": "Diane Reyes", "widgets": 6,  "last_refresh": "3d ago", "viewers": 8,  "views_7d": 24,  "certified": False, "live": True,  "sensitivity": "Internal"},
    {"id": "brd_product",   "name": "Product analytics", "owner": "Liam Park",   "widgets": 12, "last_refresh": "4d ago", "viewers": 6,  "views_7d": 18,  "certified": False, "live": True,  "sensitivity": "Internal"},
    {"id": "brd_okr",       "name": "Q2 OKRs",           "owner": "Marco Diaz",  "widgets": 5,  "last_refresh": "just now","viewers": 22, "views_7d": 8,   "certified": False, "live": True,  "sensitivity": "Public"},
]


# ---------------------------------------------------------------------------
# Insights (Lumen Spark output)
# ---------------------------------------------------------------------------

INSIGHTS: list[dict[str, Any]] = [
    {"id": "i_001", "title": "EMEA revenue dropped 22% yesterday",     "body": "Driven by 3 SKUs: NS-204, NS-198, NS-211",                                  "severity": "high",   "kind": "anomaly",  "time": "2h ago"},
    {"id": "i_002", "title": "APAC signups up 38% week over week",     "body": "Spike correlated with LinkedIn campaign 'Q2-launch'",                       "severity": "info",   "kind": "trend",    "time": "5h ago"},
    {"id": "i_003", "title": "Conversion forecast: 4.5–5.1% next 7d",  "body": "Based on seasonality and paid spend trajectory",                            "severity": "info",   "kind": "forecast", "time": "8h ago"},
    {"id": "i_004", "title": "Customer NS-19422 likely to churn",      "body": "Engagement score dropped 60% in 14 days",                                   "severity": "medium", "kind": "anomaly",  "time": "1d ago"},
    {"id": "i_005", "title": "Top 8 customers drive 64% of expansion", "body": "Concentration is a risk and an opportunity. Dedicated CSM could lift NRR.", "severity": "info",   "kind": "opp",      "time": "1d ago"},
    {"id": "i_006", "title": "April will close $1.32M–$1.48M",         "body": "90% confidence interval. Central estimate: $1.42M.",                        "severity": "info",   "kind": "forecast", "time": "2d ago"},
]


# ---------------------------------------------------------------------------
# Anomaly alerts (Lumen Watch)
# ---------------------------------------------------------------------------

ALERTS: list[dict[str, Any]] = [
    {"id": "al_001", "severity": "high",   "title": "EMEA revenue dropped 22% vs. 7-day baseline", "body": "Detected at 14:32 UTC. Driven by SKUs NS-204, NS-198, NS-211. Likely cause: stock-out in EU warehouse.", "metric": "daily_revenue_emea",         "confidence": 94, "z_score": -3.8},
    {"id": "al_002", "severity": "info",   "title": "APAC signups +38% week over week",            "body": "Sustained spike across Singapore and Japan. Correlated with LinkedIn campaign launch on 05-14.",          "metric": "signups_apac",               "confidence": 89, "z_score": 3.1},
    {"id": "al_003", "severity": "medium", "title": "Customer NS-19422 engagement dropped 60%",    "body": "Daily active sessions fell from avg 12 to 4 over 14 days. Churn risk score: high.",                       "metric": "customer_engagement_score",  "confidence": 76, "z_score": -2.4},
    {"id": "al_004", "severity": "high",   "title": "Stripe payment failure rate jumped to 4.8%",  "body": "Spike began 03:14 UTC. Concentrated in EU card network.",                                                 "metric": "stripe_failure_rate",        "confidence": 97, "z_score": 4.2},
]


# ---------------------------------------------------------------------------
# Data sources
# ---------------------------------------------------------------------------

SOURCES: list[dict[str, Any]] = [
    {"id": "src_sf",  "name": "Snowflake — production",   "type": "snowflake", "details": "analytics.NOVASTACK_PROD · 42 schemas · 1,284 tables", "status": "connected", "last_sync": "2m ago",  "color": "#29B5E8", "logo": "❄"},
    {"id": "src_bq",  "name": "BigQuery — marketing",     "type": "bigquery",  "details": "novastack-mkt.analytics · 8 datasets · 312 tables",     "status": "connected", "last_sync": "5m ago",  "color": "#4285F4", "logo": "G"},
    {"id": "src_st",  "name": "Stripe — production",      "type": "stripe",    "details": "Billing & subscriptions · 12 entities",                  "status": "connected", "last_sync": "8m ago",  "color": "#635BFF", "logo": "S"},
    {"id": "src_pg",  "name": "Postgres — app DB",        "type": "postgres",  "details": "app_db · read replica · 84 tables",                      "status": "slow",      "last_sync": "22m ago", "color": "#3D5A80", "logo": "P"},
    {"id": "src_hb",  "name": "HubSpot — CRM",            "type": "hubspot",   "details": "Contacts, deals, companies · 6 entities",                "status": "connected", "last_sync": "14m ago", "color": "#FF7A59", "logo": "H"},
]


# ---------------------------------------------------------------------------
# Workflows (Lumen AI agents)
# ---------------------------------------------------------------------------

WORKFLOWS: list[dict[str, Any]] = [
    {"id": "wf_001", "name": "Monday revenue brief",     "schedule": "Every Monday at 9:00 AM · Slack #leadership", "status": "active",    "active": True,  "last_run": "Mon 09:00", "runs_total": 14,  "steps": ["Query revenue", "Detect anomalies", "AI summarize", "Post to Slack"]},
    {"id": "wf_002", "name": "Churn risk alerts",        "schedule": "When engagement drops > 50% in 14 days",      "status": "active",    "active": True,  "last_run": "2h ago",    "runs_total": 38,  "steps": ["Watch engagement", "Score risk", "Create CSM task", "Email CSM"]},
    {"id": "wf_003", "name": "Daily insight digest",     "schedule": "Every day at 8:00 AM · Email to subscribers", "status": "active",    "active": True,  "last_run": "8:00 AM",   "runs_total": 122, "steps": ["Run Spark", "Top 3 insights", "Render email", "Send to 42 users"]},
    {"id": "wf_004", "name": "Stripe failure escalation","schedule": "When payment failure rate > 3%",              "status": "triggered", "active": True,  "last_run": "03:14 UTC", "runs_total": 2,   "steps": ["Detect spike", "Root-cause analysis", "Page on-call", "Open incident"]},
    {"id": "wf_005", "name": "Quarterly board deck",     "schedule": "Last Friday of quarter at 5:00 PM",           "status": "paused",    "active": False, "last_run": "14 days ago","runs_total": 4,  "steps": ["Pull KPIs", "Generate narrative", "Render slides", "Email to board"]},
]


# ---------------------------------------------------------------------------
# Conversations (Lumen Ask history)
# ---------------------------------------------------------------------------

CONVERSATIONS: list[dict[str, Any]] = [
    {"id": "cv_001", "title": "Q1 revenue by region",         "when": "today",     "messages": 2},
    {"id": "cv_002", "title": "Top customers by churn risk",  "when": "today",     "messages": 4},
    {"id": "cv_003", "title": "EMEA signup analysis",         "when": "today",     "messages": 3},
    {"id": "cv_004", "title": "Marketing spend ROI",          "when": "yesterday", "messages": 6},
    {"id": "cv_005", "title": "Cohort retention curves",      "when": "yesterday", "messages": 2},
    {"id": "cv_006", "title": "CAC by channel",               "when": "yesterday", "messages": 8},
    {"id": "cv_007", "title": "Stripe payment failures",      "when": "last week", "messages": 5},
    {"id": "cv_008", "title": "Feature adoption analysis",    "when": "last week", "messages": 3},
]


# ---------------------------------------------------------------------------
# Newsletter subscriptions (grows during runtime)
# ---------------------------------------------------------------------------

NEWSLETTER_SUBSCRIBERS: list[dict[str, Any]] = []
TRIAL_SIGNUPS: list[dict[str, Any]] = []
DEMO_REQUESTS: list[dict[str, Any]] = []


# ---------------------------------------------------------------------------
# Helpers — state mutation used by admin actions
# ---------------------------------------------------------------------------

def find_company(company_id: str) -> dict[str, Any] | None:
    return next((c for c in COMPANIES if c["id"] == company_id), None)


def set_company_status(company_id: str, status: str, *, zero_mrr: bool = False) -> dict[str, Any] | None:
    c = find_company(company_id)
    if not c:
        return None
    c["status"] = status
    if zero_mrr:
        c["mrr"] = 0
    return c


def add_audit(actor: str, action: str, target: str, reason: str, ip: str = "10.4.2.18") -> None:
    AUDIT_LOG.insert(0, {
        "id": f"a_{len(AUDIT_LOG)+1:03d}",
        "when": "just now",
        "actor": actor,
        "action": action,
        "target": target,
        "reason": reason,
        "ip": ip,
    })


# ---------------------------------------------------------------------------
# Ask AI — mock answer generator
# ---------------------------------------------------------------------------

def _series(n: int, start: float, slope: float, noise: float = 0.08) -> list[float]:
    out = []
    val = start
    for i in range(n):
        val = val * (1 + slope + (random.random() - 0.5) * noise)
        out.append(round(val, 2))
    return out


def generate_ask_response(question: str) -> dict[str, Any]:
    """Mock LLM response. Picks chart shape based on keyword in the question."""
    q = question.lower()
    base = {
        "id": f"ans_{random.randint(10000, 99999)}",
        "question": question,
        "latency_ms": random.randint(1800, 3400),
        "model": "claude-sonnet-4-6",
        "confidence": random.choice(["high", "high", "medium"]),
        "sources": ["fct_orders", "dim_region"],
    }

    if "forecast" in q or "predict" in q or "next" in q:
        actuals = _series(12, 100000, 0.04)
        forecasts = _series(8, actuals[-1], 0.05, 0.04)
        return {
            **base,
            "summary": "Lumen forecasts continued growth based on Q1 trajectory and seasonality. Central estimate $1.42M for next month with ±$80k confidence band.",
            "chart": {"type": "line+forecast", "actuals": actuals, "forecasts": forecasts},
            "kpis": [
                {"label": "Next 7 days",  "value": "$348k",  "delta": "+12%", "trend": "up"},
                {"label": "Next 30 days", "value": "$1.42M", "delta": "+14%", "trend": "up"},
                {"label": "Confidence",   "value": "94.2%",  "delta": "MAPE 5.8%", "trend": "flat"},
            ],
        }

    if "region" in q or "geography" in q or "country" in q:
        return {
            **base,
            "summary": "Q1 revenue grew 14.2% over Q4, driven by EMEA (+24%). Americas remained the largest absolute contributor at $1.86M.",
            "chart": {"type": "bar", "categories": ["EMEA", "Americas", "APAC"], "values": [1420000, 1860000, 560000]},
            "kpis": [
                {"label": "EMEA",     "value": "$1.42M", "delta": "+24%", "trend": "up"},
                {"label": "Americas", "value": "$1.86M", "delta": "+9%",  "trend": "up"},
                {"label": "APAC",     "value": "$0.56M", "delta": "+38%", "trend": "up"},
            ],
        }

    if "churn" in q or "retention" in q:
        return {
            **base,
            "summary": "Monthly churn declined 0.3pp to 1.6% — driven by reduced enterprise churn after the renewal team intervention in March.",
            "chart": {"type": "line", "values": _series(12, 2.5, -0.02, 0.05)},
            "kpis": [
                {"label": "Churn rate",    "value": "1.6%",  "delta": "-0.3pp", "trend": "up"},
                {"label": "Net retention", "value": "112%",  "delta": "+4pp",   "trend": "up"},
                {"label": "Voluntary",     "value": "1.1%",  "delta": "-0.2pp", "trend": "up"},
            ],
        }

    if "customer" in q or "top" in q:
        return {
            **base,
            "summary": "Acme Corp leads with $248k ARR, growing 12% QoQ. Top 5 customers represent 38% of total ARR — concentrated but expanding.",
            "chart": {"type": "table", "rows": [
                {"customer": "Acme Corp",        "plan": "Enterprise", "arr": "$248,000", "delta": "+12%"},
                {"customer": "Globex Inc",       "plan": "Enterprise", "arr": "$182,400", "delta": "+8%"},
                {"customer": "Initech",          "plan": "Team",       "arr": "$96,000",  "delta": "-4%"},
                {"customer": "Umbrella",         "plan": "Enterprise", "arr": "$84,200",  "delta": "+18%"},
                {"customer": "Stark Industries", "plan": "Team",       "arr": "$62,800",  "delta": "+22%"},
            ]},
            "kpis": [
                {"label": "Top customer",      "value": "Acme",     "delta": "$248k",  "trend": "flat"},
                {"label": "Top 5 share",       "value": "38%",      "delta": "of ARR", "trend": "flat"},
                {"label": "Avg customer ARR",  "value": "$74.2k",   "delta": "+9%",    "trend": "up"},
            ],
        }

    # Default — generic revenue answer
    return {
        **base,
        "summary": "Revenue grew 14.2% over the previous period. EMEA was the strongest segment. The dashboard breakdown is shown below.",
        "chart": {"type": "line", "values": _series(12, 95000, 0.03, 0.06)},
        "kpis": [
            {"label": "Revenue",   "value": "$3.84M", "delta": "+14.2%", "trend": "up"},
            {"label": "Customers", "value": "412",    "delta": "+22%",   "trend": "up"},
            {"label": "CAC",       "value": "$182",   "delta": "-4.1%",  "trend": "up"},
        ],
    }
