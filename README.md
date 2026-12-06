# Synapse

[![CI](https://img.shields.io/github/actions/workflow/status/raosam23/Synapse/ci.yml?branch=main&label=CI)](https://github.com/raosam23/Synapse/actions/workflows/ci.yml) ![Status: v1.0.0 complete](https://img.shields.io/badge/status-v1.0.0_complete-brightgreen)

**Synapse** is an AI-assisted scrum app. You create a project, paste requirements (team, duration, product details), and agents:

1. Review the requirements and write an **AI opinion**
2. Break work into **backlog** tickets with story points
3. Lay out fixed **2-week sprints** for the project duration
4. Fill the current sprint by **capacity** (8 points per person)
5. Flag **delivery risk** on tasks (comments are the progress signal in v1)

Product rules for v1.0.0 live in [`AGENTS.md`](./AGENTS.md).

**Stack:** FastAPI · LangGraph · xAI Grok (`grok-3-mini`) · Postgres · Next.js · Zustand · Docker Compose

---

## Screenshots

Captured from a production Next.js build of the real UI (desktop ~1440px). API responses were mocked with Playwright route interception — no live backend or LLM keys.

### Log in

![Synapse login screen](docs/screenshots/01-login.png)

### Projects — empty state

![Projects empty state](docs/screenshots/02-projects-empty.png)

### Projects — list

![Projects list with Campus Meal Planner](docs/screenshots/03-projects-list.png)

### Project overview — requirements, AI opinion, agents

![Project overview with AI opinion and agent actions](docs/screenshots/04-project-overview.png)

### Sprint board

![Kanban board with backlog, todo, doing, and done](docs/screenshots/05-sprint-board.png)

### Team roster — name/email search

![Team roster with searchable member add](docs/screenshots/06-team-roster.png)

### Refreshing the screenshots

Images come from the **real UI** with **mocked** `http://localhost:8000` responses (no Postgres/LLM required for capture).

```bash
cd frontend
bun install
bunx playwright install chromium   # first time only
bun run screenshots
```

That builds the app, starts `next start`, writes PNGs under `docs/screenshots/`, and stops the server. Script: [`scripts/capture-screenshots.mjs`](./scripts/capture-screenshots.mjs).

---

## What you can do in the UI

| Area | Routes | Notes |
| --- | --- | --- |
| Auth | `/login`, `/register` | Cookie session via the API |
| Projects | `/projects`, `/projects/new` | List, create, empty state |
| Overview | `/projects/[id]` | Requirements, AI opinion, agent buttons |
| Board | `/projects/[id]/board` | Kanban `backlog` / `todo` / `doing` / `done` |
| Backlog / List | `…/backlog`, `…/list` | Backlog-only and full issue list |
| Sprints | `…/sprints` | Generated 2-week windows |
| Team | `…/team` | Search users by name/email, add skills, roster |

Task detail (comments + dependencies) opens from board/backlog/list. Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zustand, Bun.

---

## Run with Docker Compose (recommended)

One command for Postgres + API + UI (bind-mounts your local code):

```bash
cp .env.example .env
# set XAI_API_KEY in .env for live agent runs (pytest does not need it)
docker compose up --build
```

- UI: [http://localhost:3000](http://localhost:3000)
- API / Swagger: [http://localhost:8000](http://localhost:8000) · [http://localhost:8000/docs](http://localhost:8000/docs)

Migrations are not applied on container start:

```bash
docker compose exec backend uv run alembic upgrade head
```

---

## Run without full Compose (host apps + Docker Postgres)

Needs Docker Compose v2, [uv](https://docs.astral.sh/uv/), and [Bun](https://bun.sh/).

```bash
cp .env.example .env
docker compose up database -d
```

Postgres is on `localhost:5432`. A new volume also creates `synapse_test`. If the volume predates that init script:

```bash
docker compose exec database psql -U "$POSTGRES_USER" -c "CREATE DATABASE synapse_test;"
```

**Backend**

```bash
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

**Frontend**

```bash
cd frontend
bun install
bun run dev
```

Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` (already in `.env.example`). CORS allows `http://localhost:3000` with credentials.

---

## Environment

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Backend | `postgresql+asyncpg://…@localhost:5432/synapse_db` on host; hostname `database` in Compose |
| `TEST_DATABASE_URL` | Pytest | Dedicated `synapse_test` DB — never `synapse_db` |
| `SECRET_KEY` | JWT | Required |
| `XAI_API_KEY` | Live agents only | Not used by pytest/CI (LLM is mocked) |
| `LLM_MODEL` | Agents | Defaults to `grok-3-mini` |
| `NEXT_PUBLIC_API_BASE_URL` | Frontend | `http://localhost:8000` |

---

## Agents and LLM usage

| Endpoint | Agent |
| --- | --- |
| `POST /api/v1/projects/{id}/agents/run` | Requirement Analyzer → `ai_opinion` + backlog tasks |
| `POST /api/v1/projects/{id}/agents/plan-sprint` | Sprint Planner → capacity fill / assign |
| `POST /api/v1/projects/{id}/agents/analyze-risk` | Risk Analyzer → `Task.risk_flag` |

Shared client: `backend/app/agents/llm.py` (`ChatXAI`). **Pytest and GitHub Actions mock these runners** — they do not call xAI. Only live UI/API agent clicks with `XAI_API_KEY` set hit the model.

---

## Backend

### Stack

| Piece | What the repo uses |
| --- | --- |
| API | FastAPI, Pydantic v2, Uvicorn |
| Data | SQLModel, SQLAlchemy async (`asyncpg`), Alembic (`psycopg`) |
| Auth | JWT (`python-jose`) in an httpOnly cookie, passwords hashed with bcrypt |
| Agents | LangGraph, `langchain-xai` (`ChatXAI` / Grok) |
| Database | Postgres 15.4 |
| Language | Python 3.12+ (`uv`) |
| Checks | pytest, pytest-asyncio, Ruff |

### Architecture

```text
HTTP
  └─ app/main.py                  FastAPI app, CORS for http://localhost:3000
       ├─ GET /health
       └─ app/api/router.py       prefix /api/v1
            └─ app/api/routes/     auth, users, projects, team members, sprints,
                                   tasks, task dependencies, comments
                 ├─ app/schemas/
                 ├─ app/models/
                 ├─ app/db/
                 └─ app/agents/
                      ├─ llm.py        shared ChatXAI (Grok) client
                      ├─ graph.py
                      ├─ analyzer.py
                      ├─ planner.py
                      ├─ capacity.py
                      └─ risk.py
```

Tables: `users`, `revoked_tokens`, `projects`, `team_members`, `sprints`, `tasks`, `task_dependencies`, `comments`. Task status is one of `backlog`, `todo`, `doing`, `done`. New tasks default to `backlog` with `sprint_id` null.

### API (summary)

Interactive docs: [http://localhost:8000/docs](http://localhost:8000/docs).

`GET /health` is public. Register and login are public and set the `access_token` cookie. Every other `/api/v1` route requires that cookie. The API does **not** read an `Authorization` header.

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | 201, sets cookie, returns user |
| POST | `/api/v1/auth/login` | 200, sets cookie, returns user |
| POST | `/api/v1/auth/logout` | Revokes JWT, clears cookie |
| GET | `/api/v1/auth/me` | Current user |
| GET | `/api/v1/users/?q=` | Name/email search (min 2 chars, top 10) |
| * | `/api/v1/projects/…` | CRUD + three agent POSTs above |
| * | `/api/v1/team-members/…` | Roster seats linked to `User` |
| * | `/api/v1/sprints/…` | POST creates consecutive 2-week windows |
| * | `/api/v1/tasks/…` | Optional `?project_id=` / `?status=` |
| * | `/api/v1/task-dependencies/…` | `from_task` → `to_task` |
| * | `/api/v1/comments/…` | Optional `?task_id=`; author set server-side |

### Tests

```bash
cd backend
uv run pytest
uv run ruff check .
uv run ruff format --check .
```

Pytest migrates/truncates `synapse_test` only. Agent tests replace the LLM path, so they run without `XAI_API_KEY`.

---

## Frontend APIs the UI calls

Base URL: `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:8000`). All requests use `credentials: "include"`.

| Method | Path | Typical response |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | `UserRead` `{ id, email, name, created_at }` |
| POST | `/api/v1/auth/login` | `UserRead` |
| POST | `/api/v1/auth/logout` | empty |
| GET | `/api/v1/auth/me` | `UserRead` |
| GET | `/api/v1/users/?q=` | `UserSearchResult[]` `{ id, email, name }` |
| GET/POST/PUT/DELETE | `/api/v1/projects/…` | `Project` / list / `AgentRunRead` `{ project_id, message }` |
| GET/POST/PUT/DELETE | `/api/v1/team-members/…` | `TeamMember` `{ id, name, skills, user_id, project_id }` |
| GET/POST/DELETE | `/api/v1/sprints/…` | `Sprint` `{ id, project_id, index, start_date, end_date }` |
| GET/POST/PUT/DELETE | `/api/v1/tasks/…` | `Task` (status, assignee, sprint, points, risk_flag, …) |
| GET/POST/DELETE | `/api/v1/task-dependencies/…` | `TaskDependency` |
| GET/POST/PUT/DELETE | `/api/v1/comments/…` | `Comment` `{ id, task_id, body, user_id, is_ai, … }` |

There is no frontend unit-test script yet. CI runs `bun run lint`.

---

## CI

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) on PRs and pushes to `main`:

1. **lint** — Ruff (backend), ESLint (frontend)
2. **test** — Postgres `synapse_ci`, `alembic upgrade head`, `uv run pytest` (no LLM secrets)
3. **docker** — build backend/frontend images (not pushed)

---

## Layout

```text
Synapse/
├── backend/                 # FastAPI, agents, Alembic, tests
├── frontend/                # Next.js UI
├── docs/screenshots/        # README screenshots
├── scripts/capture-screenshots.mjs
├── .github/workflows/ci.yml
├── docker-compose.yml
├── .env.example
├── AGENTS.md
└── README.md
```
