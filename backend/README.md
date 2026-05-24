# Lumen mock backend

A local FastAPI server that fakes everything the Lumen frontend needs: auth, workspace data, AI chat answers, admin actions, marketing form handlers. It also serves the static frontend so everything runs on one port — no CORS pain.

## Setup (Windows)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

## Setup (macOS / Linux)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

Or just double-click [`run.bat`](run.bat) on Windows.

## What you get

| URL | What |
|---|---|
| <http://localhost:8000/> | Marketing site (`site-editorial/`) |
| <http://localhost:8000/app/> | Customer app (`app-v2/`) |
| <http://localhost:8000/admin/> | Staff admin console (`admin/`) |
| <http://localhost:8000/site/> | Original 3D marketing site (`site/`) |
| <http://localhost:8000/app/system.html> | Design system reference |
| <http://localhost:8000/docs> | **Interactive API docs** (Swagger UI) |
| <http://localhost:8000/redoc> | Alternative API docs (ReDoc) |

## Endpoints overview

### Auth
- `POST /api/auth/signup` — body: `{ email, password, workspace_name? }`
- `POST /api/auth/signin` — body: `{ email, password }`
- `POST /api/auth/signout`
- `GET  /api/auth/me`

### Workspace (customer-facing app)
- `GET /api/workspace/home` — greeting + KPIs + insights + activity
- `GET /api/boards` — list boards
- `GET /api/boards/{id}` — board detail with widgets
- `GET /api/insights` — Spark insights (filter by `?severity=high&kind=anomaly`)
- `GET /api/alerts` — Watch anomaly alerts
- `GET /api/sources` — connected data sources
- `GET /api/workflows` — AI workflows
- `PATCH /api/workflows/{id}/toggle` — flip workflow on/off

### Lumen Ask (the AI)
- `GET /api/ask/conversations` — conversation history
- `POST /api/ask` — body: `{ question }`, returns chart + KPIs + sources + narrative. Latency ~2–3 seconds (intentional).

### Admin (staff console)
- `GET /api/admin/overview` — top-level KPIs
- `GET /api/admin/companies?q=&status=&plan=` — search, filter
- `GET /api/admin/companies/{id}` — company detail with members
- `POST /api/admin/companies/{id}/pause` — body: `{ reason }`
- `POST /api/admin/companies/{id}/resume`
- `POST /api/admin/companies/{id}/start`
- `POST /api/admin/companies/{id}/cancel` — body: `{ reason }`
- `POST /api/admin/companies/{id}/plan` — body: `{ new_plan }`
- `GET /api/admin/users?q=&status=`
- `GET /api/admin/subscriptions` — billing-focused view
- `GET /api/admin/audit?actor=&action=` — audit log
- `GET /api/admin/staff` — Lumen team
- `GET /api/admin/incidents` — open issues
- `GET /api/admin/quotas` — per-workspace usage caps

### Marketing
- `POST /api/newsletter/subscribe` — body: `{ email }`
- `POST /api/trial` — body: `{ email, workspace_name? }`
- `POST /api/contact` — body: `{ email, company?, message? }`

### Debug
- `GET /api/health` — health check
- `GET /api/_stats` — peek at runtime state

## Test from the terminal

```bash
# Health
curl http://localhost:8000/api/health

# Ask the AI
curl -X POST http://localhost:8000/api/ask -H "Content-Type: application/json" \
  -d "{\"question\":\"Show me Q1 revenue by region\"}"

# Pause a workspace
curl -X POST http://localhost:8000/api/admin/companies/wsp_acme/pause \
  -H "Content-Type: application/json" \
  -d "{\"reason\":\"payment-pending\"}"
```

## Or click around in the docs

The Swagger UI at <http://localhost:8000/docs> lets you call every endpoint from the browser with a "Try it out" button. Perfect for exploring.

## Behavior notes

- **State is in-memory** — restarts wipe newsletter signups, audit entries you added, etc.
- **Latency is faked** — every endpoint sleeps 80–280ms (Ask sleeps 1800–3400ms) so the UI feels alive.
- **CORS is open** (`*`) — convenient for local development. Lock down before production.
- **Auto-reload** — `uvicorn` is started with `reload=True`, so editing `main.py` or `data.py` restarts automatically.

## Connecting the frontend

The static frontend is **already wired to load** from the same origin once you run via `main.py`. To call API from frontend JS:

```js
const r = await fetch('/api/workspace/home');
const data = await r.json();
console.log(data.greeting);  // → "Good morning, Jihad"
```

The Ask endpoint:

```js
const r = await fetch('/api/ask', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({ question: 'Why did revenue dip last Tuesday?' }),
});
const answer = await r.json();
// { summary, chart, kpis, sources, latency_ms, model, confidence }
```

## Promoting to real

When you're ready to ship a real backend:

1. Swap `data.py` in-memory lists for a real database (Postgres + SQLAlchemy or Prisma).
2. Replace the mocked auth with real JWT signing + a session store.
3. Implement `/api/ask` against a real Anthropic SDK call with prompt caching.
4. Add rate limiting, audit-log persistence, and webhook delivery.
5. Move static-file hosting out of FastAPI behind a CDN (Cloudflare).

The endpoint contracts in this mock are designed to map 1-to-1 to production.
