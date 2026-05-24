"""
Lumen mock backend — FastAPI.

Run:
    pip install -r requirements.txt
    python main.py
    # then open http://localhost:8000

Endpoints documented at: http://localhost:8000/docs
"""

import asyncio
import random
from pathlib import Path
from datetime import datetime
from typing import Any

from fastapi import FastAPI, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field

import data

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Lumen API (mock)",
    description="Local mock backend for the Lumen marketing site, app, and admin console.",
    version="0.1.0",
)

# CORS — allow the static site to call us from file:// or other origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parent.parent


async def realistic_delay(min_ms: int = 80, max_ms: int = 280) -> None:
    """Simulate real network latency so the UI feels alive."""
    await asyncio.sleep(random.randint(min_ms, max_ms) / 1000)


# ---------------------------------------------------------------------------
# Pydantic models — request bodies
# ---------------------------------------------------------------------------

class SignupBody(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    workspace_name: str | None = None


class SigninBody(BaseModel):
    email: EmailStr
    password: str


class PauseBody(BaseModel):
    reason: str = Field(..., description="payment-pending | customer-request | ToS-violation | security-incident | other")


class CancelBody(BaseModel):
    reason: str


class ChangePlanBody(BaseModel):
    new_plan: str = Field(..., description="Starter | Team | Enterprise")


class AskBody(BaseModel):
    question: str = Field(..., min_length=1)
    conversation_id: str | None = None


class NewsletterBody(BaseModel):
    email: EmailStr


class TrialBody(BaseModel):
    email: EmailStr
    workspace_name: str | None = None
    source: str | None = None


class ContactBody(BaseModel):
    email: EmailStr
    company: str | None = None
    message: str | None = None


# ===========================================================================
# AUTH
# ===========================================================================

@app.post("/api/auth/signup", tags=["auth"])
async def signup(body: SignupBody):
    await realistic_delay(200, 600)
    return {
        "ok": True,
        "user": {
            "id": f"u_new_{random.randint(1000, 9999)}",
            "email": body.email,
            "name": body.email.split("@")[0].title(),
        },
        "workspace": {
            "id": f"wsp_new_{random.randint(1000, 9999)}",
            "name": body.workspace_name or "My Workspace",
        },
        "token": "mock_jwt_" + ".".join(["a"*20, "b"*30, "c"*40]),
    }


@app.post("/api/auth/signin", tags=["auth"])
async def signin(body: SigninBody):
    await realistic_delay(150, 350)
    if body.password == "wrong":
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {
        "ok": True,
        "user": {"id": "u_001", "email": body.email, "name": "Jihad C."},
        "token": "mock_jwt_" + ".".join(["a"*20, "b"*30, "c"*40]),
    }


@app.post("/api/auth/signout", tags=["auth"])
async def signout():
    await realistic_delay(50, 120)
    return {"ok": True}


@app.get("/api/auth/me", tags=["auth"])
async def me():
    await realistic_delay()
    return {
        "id": "u_001",
        "email": "jihad@novastack.io",
        "name": "Jihad C.",
        "role": "Owner",
        "workspace": {"id": "wsp_nova", "name": "Novastack", "plan": "Enterprise"},
    }


# ===========================================================================
# WORKSPACE (customer-facing app)
# ===========================================================================

@app.get("/api/workspace/home", tags=["workspace"])
async def workspace_home():
    """The Home view payload — greeting, KPIs, boards, insights, activity."""
    await realistic_delay()
    return {
        "greeting": "Good morning, Jihad",
        "kpis": [
            {"label": "Revenue today", "value": "$48,210", "delta": "+14.2%", "trend": "up",   "sparkline": [22, 18, 20, 12, 14, 8, 4]},
            {"label": "Active users",  "value": "3,184",   "delta": "+8.6%",  "trend": "up",   "sparkline": [22, 18, 20, 16, 12, 14, 8]},
            {"label": "Conversion",    "value": "4.82%",   "delta": "-1.2%",  "trend": "down", "sparkline": [8, 10, 8, 14, 12, 16, 20]},
            {"label": "CAC",           "value": "$182",    "delta": "-4.1%",  "trend": "up",   "sparkline": [8, 12, 14, 16, 18, 20, 22]},
        ],
        "recent_boards":   data.BOARDS[:4],
        "insights":        data.INSIGHTS[:4],
        "activity": [
            {"actor": "Diane",  "verb": "shared",      "target": "Revenue overview",        "when": "12m ago", "color": 1},
            {"actor": "Marco",  "verb": "created",     "target": "Q2 OKRs",                  "when": "1h ago",  "color": 2},
            {"actor": "Aisha",  "verb": "connected",   "target": "Stripe production",        "when": "3h ago",  "color": 4},
            {"actor": "Lumen",  "verb": "generated",   "target": "4 insights from fct_orders","when": "5h ago", "color": 3},
        ],
    }


@app.get("/api/boards", tags=["workspace"])
async def list_boards():
    await realistic_delay()
    return {"boards": data.BOARDS, "total": len(data.BOARDS)}


@app.get("/api/boards/{board_id}", tags=["workspace"])
async def get_board(board_id: str):
    await realistic_delay()
    board = next((b for b in data.BOARDS if b["id"] == board_id), None)
    if not board:
        raise HTTPException(404, detail="Board not found")
    # Add detail payload
    return {
        **board,
        "filters": ["Last 90 days", "All regions", "All products"],
        "kpis": [
            {"label": "Total revenue", "value": "$3.84M", "delta": "+14.2%", "trend": "up"},
            {"label": "New customers", "value": "412",     "delta": "+22.1%", "trend": "up"},
            {"label": "ARR",           "value": "$14.2M", "delta": "+18.4%", "trend": "up"},
            {"label": "Churn rate",    "value": "2.1%",    "delta": "-0.8%",  "trend": "up"},
        ],
        "widgets": [
            {"id": "w1", "type": "area",   "title": "Revenue over time", "data": data._series(30, 95000, 0.03, 0.04)},
            {"id": "w2", "type": "bar",    "title": "By region",         "data": [{"name": "Americas", "value": 1860000}, {"name": "EMEA", "value": 1420000}, {"name": "APAC", "value": 560000}]},
            {"id": "w3", "type": "donut",  "title": "By plan tier",      "data": [{"name": "Enterprise", "value": 55}, {"name": "Team", "value": 30}, {"name": "Starter", "value": 15}]},
            {"id": "w4", "type": "funnel", "title": "Conversion funnel", "data": [{"step": "Visitors", "value": 184210}, {"step": "Signups", "value": 14820}, {"step": "Activated", "value": 5640}, {"step": "Paid", "value": 1420}, {"step": "Retained", "value": 892}]},
        ],
    }


@app.get("/api/insights", tags=["workspace"])
async def list_insights(severity: str | None = None, kind: str | None = None):
    await realistic_delay()
    out = list(data.INSIGHTS)
    if severity:
        out = [i for i in out if i["severity"] == severity]
    if kind:
        out = [i for i in out if i["kind"] == kind]
    return {"insights": out, "total": len(out)}


@app.get("/api/alerts", tags=["workspace"])
async def list_alerts(severity: str | None = None):
    await realistic_delay()
    out = list(data.ALERTS)
    if severity:
        out = [a for a in out if a["severity"] == severity]
    return {"alerts": out, "total": len(out)}


@app.get("/api/sources", tags=["workspace"])
async def list_sources():
    await realistic_delay()
    return {"sources": data.SOURCES, "total": len(data.SOURCES)}


@app.get("/api/workflows", tags=["workspace"])
async def list_workflows():
    await realistic_delay()
    return {"workflows": data.WORKFLOWS, "total": len(data.WORKFLOWS)}


@app.patch("/api/workflows/{workflow_id}/toggle", tags=["workspace"])
async def toggle_workflow(workflow_id: str):
    await realistic_delay(80, 200)
    wf = next((w for w in data.WORKFLOWS if w["id"] == workflow_id), None)
    if not wf:
        raise HTTPException(404, detail="Workflow not found")
    wf["active"] = not wf["active"]
    wf["status"] = "active" if wf["active"] else "paused"
    return wf


# ===========================================================================
# LUMEN ASK (the AI)
# ===========================================================================

@app.get("/api/ask/conversations", tags=["ask"])
async def list_conversations():
    await realistic_delay()
    return {"conversations": data.CONVERSATIONS}


@app.post("/api/ask", tags=["ask"])
async def ask(body: AskBody):
    """Simulates the AI answering a natural-language question."""
    await realistic_delay(1800, 3400)  # AI feels slow!
    return data.generate_ask_response(body.question)


# ===========================================================================
# ADMIN (Lumen staff console)
# ===========================================================================

@app.get("/api/admin/overview", tags=["admin"])
async def admin_overview():
    await realistic_delay()
    return {
        "metrics": {
            "mrr":                 184210,
            "active_workspaces":   142,
            "active_users":        2184,
            "churn_30d":           1.4,
            "new_this_period":     8,
            "net_new_users":       184,
        },
        "by_status": {
            "active":    118,
            "trial":     14,
            "paused":    6,
            "past_due":  3,
            "cancelled": 11,
        },
        "by_plan": [
            {"plan": "Starter",    "customers": 54, "mrr": 0,      "arpu": 0},
            {"plan": "Team",       "customers": 72, "mrr": 76800,  "arpu": 1067},
            {"plan": "Enterprise", "customers": 16, "mrr": 107410, "arpu": 6713},
        ],
        "recent_activity": data.AUDIT_LOG[:5],
    }


@app.get("/api/admin/companies", tags=["admin"])
async def admin_list_companies(
    q: str | None = None,
    status: str | None = None,
    plan: str | None = None,
):
    await realistic_delay()
    rows = data.COMPANIES
    if status and status != "all":
        rows = [c for c in rows if c["status"] == status]
    if plan and plan != "all":
        rows = [c for c in rows if c["plan"] == plan]
    if q:
        ql = q.lower()
        rows = [c for c in rows if ql in c["name"].lower() or ql in c["owner"].lower() or ql in c["id"].lower()]
    return {
        "companies": rows,
        "total": len(rows),
        "total_mrr": sum(c["mrr"] for c in rows),
    }


@app.get("/api/admin/companies/{company_id}", tags=["admin"])
async def admin_company_detail(company_id: str):
    await realistic_delay()
    c = data.find_company(company_id)
    if not c:
        raise HTTPException(404, detail="Company not found")
    members = [u for u in data.USERS if u["workspace_id"] == company_id]
    return {
        **c,
        "members": members,
        "metrics": {
            "ltv":                  c["mrr"] * 12 + random.randint(5000, 30000),
            "active_30d":           max(int(c["users"] * 0.9), 1),
            "queries_this_month":   random.randint(2000, 12000),
        },
        "facts": {
            "workspace_id": c["id"],
            "url":          f"{c['name'].lower().split()[0]}.lumen.ai",
            "region":       random.choice(["us-east-1", "eu-west-1", "ap-south-1"]),
            "method":       "VISA •••• 4242",
            "tax_id":       "US-EIN-12-3456789",
        },
    }


@app.post("/api/admin/companies/{company_id}/pause", tags=["admin"])
async def admin_pause(company_id: str, body: PauseBody):
    await realistic_delay(150, 350)
    c = data.set_company_status(company_id, "paused")
    if not c:
        raise HTTPException(404, detail="Company not found")
    data.add_audit("You", "paused", c["name"], body.reason)
    return {"ok": True, "company": c}


@app.post("/api/admin/companies/{company_id}/resume", tags=["admin"])
async def admin_resume(company_id: str):
    await realistic_delay(150, 350)
    c = data.set_company_status(company_id, "active")
    if not c:
        raise HTTPException(404, detail="Company not found")
    data.add_audit("You", "resumed", c["name"], "manual-resume")
    return {"ok": True, "company": c}


@app.post("/api/admin/companies/{company_id}/start", tags=["admin"])
async def admin_start(company_id: str):
    """Reactivate from cancelled/paused."""
    await realistic_delay(150, 350)
    c = data.set_company_status(company_id, "active")
    if not c:
        raise HTTPException(404, detail="Company not found")
    data.add_audit("You", "reactivated", c["name"], "manual-reactivate")
    return {"ok": True, "company": c}


@app.post("/api/admin/companies/{company_id}/cancel", tags=["admin"])
async def admin_cancel(company_id: str, body: CancelBody):
    await realistic_delay(200, 400)
    c = data.set_company_status(company_id, "cancelled", zero_mrr=True)
    if not c:
        raise HTTPException(404, detail="Company not found")
    data.add_audit("You", "cancelled", c["name"], body.reason)
    return {"ok": True, "company": c}


@app.post("/api/admin/companies/{company_id}/plan", tags=["admin"])
async def admin_change_plan(company_id: str, body: ChangePlanBody):
    await realistic_delay(180, 320)
    c = data.find_company(company_id)
    if not c:
        raise HTTPException(404, detail="Company not found")
    if body.new_plan not in {"Starter", "Team", "Enterprise"}:
        raise HTTPException(400, detail="Invalid plan")
    old = c["plan"]
    c["plan"] = body.new_plan
    data.add_audit("You", "changed plan", f"{c['name']} · {old} → {body.new_plan}", "admin-action")
    return {"ok": True, "company": c}


@app.get("/api/admin/users", tags=["admin"])
async def admin_list_users(q: str | None = None, status: str | None = None):
    await realistic_delay()
    rows = data.USERS
    if status and status != "all":
        rows = [u for u in rows if u["status"] == status]
    if q:
        ql = q.lower()
        rows = [u for u in rows if ql in u["name"].lower() or ql in u["email"].lower()]
    return {"users": rows, "total": len(rows)}


@app.get("/api/admin/subscriptions", tags=["admin"])
async def admin_list_subscriptions():
    await realistic_delay()
    return {
        "summary": {
            "mrr": 184210,
            "arr_projected": 2210520,
            "net_new_mrr": 22840,
            "failed_payments": 3,
        },
        "subscriptions": [
            {
                "id":         f"sub_{c['id'].replace('wsp_', '')}",
                "company":    c,
                "started":    c["created"],
                "next_bill":  c["renews"],
            }
            for c in data.COMPANIES
        ],
    }


@app.get("/api/admin/audit", tags=["admin"])
async def admin_audit_log(actor: str | None = None, action: str | None = None):
    await realistic_delay()
    rows = data.AUDIT_LOG
    if actor:
        rows = [a for a in rows if actor.lower() in a["actor"].lower()]
    if action:
        rows = [a for a in rows if action.lower() in a["action"].lower()]
    return {"entries": rows, "total": len(rows)}


@app.get("/api/admin/staff", tags=["admin"])
async def admin_list_staff():
    await realistic_delay()
    return {"staff": data.STAFF, "total": len(data.STAFF)}


@app.get("/api/admin/incidents", tags=["admin"])
async def admin_incidents():
    await realistic_delay()
    return {
        "incidents": [
            {
                "id":           "inc_001",
                "severity":     "high",
                "title":        "Snowflake connector degraded for 4 workspaces",
                "body":         "Query latency >30s on EU-region Snowflake accounts.",
                "affected":     ["Acme", "Initech", "Globex", "Wonka"],
                "started":      "14:32 UTC",
                "duration":     "1h 24m",
                "owner":        "Marco",
                "status":       "investigating",
            },
            {
                "id":           "inc_002",
                "severity":     "medium",
                "title":        "Anthropic API rate limited — 0.4% of requests retried",
                "body":         "No user-visible impact; transparent retries handled it.",
                "affected":     [],
                "started":      "11:08 UTC",
                "duration":     "4h 48m",
                "owner":        "—",
                "status":       "monitoring",
            },
        ]
    }


@app.get("/api/admin/quotas", tags=["admin"])
async def admin_quotas():
    await realistic_delay()
    return {
        "summary": {
            "queries_24h":   128000,
            "ai_24h":        12400,
            "ai_spend_24h":  184,
            "over_quota":    3,
            "throttled":     1,
        },
        "workspaces": [
            {"company_id": "wsp_umbr", "name": "Umbrella",        "queries_pct": 92,  "ai_pct": 88,  "status": "over"},
            {"company_id": "wsp_glbx", "name": "Globex Inc",      "queries_pct": 62,  "ai_pct": 54,  "status": "ok"},
            {"company_id": "wsp_init", "name": "Initech",         "queries_pct": 100, "ai_pct": 100, "status": "throttled"},
            {"company_id": "wsp_acme", "name": "Acme Corp",       "queries_pct": 38,  "ai_pct": 42,  "status": "ok"},
            {"company_id": "wsp_cyrn", "name": "Cyberdyne",       "queries_pct": 84,  "ai_pct": 92,  "status": "over"},
        ],
    }


# ===========================================================================
# MARKETING (newsletter, trial, contact)
# ===========================================================================

@app.post("/api/newsletter/subscribe", tags=["marketing"])
async def newsletter_subscribe(body: NewsletterBody):
    await realistic_delay(150, 300)
    entry = {"email": body.email, "ts": datetime.utcnow().isoformat()}
    data.NEWSLETTER_SUBSCRIBERS.append(entry)
    return {"ok": True, "message": "You're on the list. First note ships next month."}


@app.post("/api/trial", tags=["marketing"])
async def trial_signup(body: TrialBody):
    await realistic_delay(200, 500)
    entry = {**body.model_dump(), "ts": datetime.utcnow().isoformat()}
    data.TRIAL_SIGNUPS.append(entry)
    return {
        "ok": True,
        "redirect": "/app/onboarding",
        "workspace": {"id": f"wsp_new_{random.randint(1000, 9999)}", "name": body.workspace_name or "Trial Workspace"},
    }


@app.post("/api/contact", tags=["marketing"])
async def contact(body: ContactBody):
    await realistic_delay()
    entry = {**body.model_dump(), "ts": datetime.utcnow().isoformat()}
    data.DEMO_REQUESTS.append(entry)
    return {"ok": True, "message": "Got it. Our team will reach out within 1 business day."}


# ===========================================================================
# STATS — peek at runtime state (handy for verifying things work)
# ===========================================================================

@app.get("/api/_stats", tags=["debug"])
async def runtime_stats():
    """Lightweight debug endpoint — shows current in-memory state size."""
    return {
        "companies":           len(data.COMPANIES),
        "users":               len(data.USERS),
        "audit_entries":       len(data.AUDIT_LOG),
        "newsletter_subs":     len(data.NEWSLETTER_SUBSCRIBERS),
        "trial_signups":       len(data.TRIAL_SIGNUPS),
        "demo_requests":       len(data.DEMO_REQUESTS),
        "uptime_started":      datetime.utcnow().isoformat(),
    }


@app.get("/api/health", tags=["debug"])
async def health():
    return {"ok": True, "service": "lumen-mock-backend", "version": "0.1.0"}


# ===========================================================================
# STATIC SITE HOSTING
# Serves the marketing site + apps from the same origin so fetch() works
# without CORS hassles. URLs:
#     /                  → site-editorial/
#     /app/              → app-v2/
#     /admin/            → admin/
#     /site/             → site/ (original 3D version)
#     /system/           → app-v2/system.html (design system)
# ===========================================================================

# Helper to robustly mount only directories that actually exist
def _mount_if_exists(url: str, folder: str, *, html: bool = True) -> None:
    path = PROJECT_ROOT / folder
    if path.is_dir():
        app.mount(url, StaticFiles(directory=str(path), html=html), name=folder)


_mount_if_exists("/app",   "app-v2")
_mount_if_exists("/admin", "admin")
_mount_if_exists("/site",  "site")
_mount_if_exists("/v1",    "app")          # the legacy app v1
# Mount the editorial site at root LAST so it doesn't shadow sibling paths
_mount_if_exists("/",      "site-editorial")


# Convenience redirects
@app.get("/api", include_in_schema=False)
async def api_root():
    return {
        "service":   "Lumen mock backend",
        "docs":      "/docs",
        "endpoints": [
            "/api/auth/me",
            "/api/workspace/home",
            "/api/boards",
            "/api/insights",
            "/api/alerts",
            "/api/sources",
            "/api/workflows",
            "/api/ask",
            "/api/admin/overview",
            "/api/admin/companies",
            "/api/admin/users",
            "/api/admin/audit",
            "/api/admin/staff",
            "/api/newsletter/subscribe",
            "/api/trial",
            "/api/contact",
        ],
        "apps": {
            "marketing_site": "/",
            "app":            "/app/",
            "admin":          "/admin/",
            "design_system":  "/app/system.html",
        },
    }


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn

    print()
    print("  ----------------------------------------------------------")
    print("    Lumen mock backend")
    print("  ----------------------------------------------------------")
    print("    Marketing site  ->  http://localhost:8000")
    print("    App             ->  http://localhost:8000/app/")
    print("    Admin           ->  http://localhost:8000/admin/")
    print("    API docs        ->  http://localhost:8000/docs")
    print("  ----------------------------------------------------------")
    print()

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
