# Todo app

A simple three-tier app built for project demos: add, tick off and delete todos. 

```
Browser --> frontend (React + Tailwind, nginx :8080) --/api--> backend (FastAPI :8000) --> PostgreSQL
```

## Layout

```
backend/              FastAPI app, Alembic migration, pytest tests, Dockerfile
frontend/             React (Vite) + Tailwind CSS, Vitest tests, nginx.conf, Dockerfile
docker-compose.yml    runs all three tiers locally (for development only)
.github/workflows/    CI goes here
```

## API

| Method | Path | Purpose |
|---|---|---|
| GET | /api/todos | List todos |
| POST | /api/todos | Create a todo: `{ "title": "..." }` |
| PATCH | /api/todos/{id} | Update `title` and/or `done` |
| DELETE | /api/todos/{id} | Delete a todo |
| GET | /health | Liveness probe |
| GET | /ready | Readiness probe (checks the database) |
| GET | /metrics | App Metrics |

## Configuration

The backend reads one environment variable: `DATABASE_URL` (required).
The frontend has no runtime configuration: it calls `/api` on the same host.

## Run everything with Docker

```bash
docker compose up --build
```

Open http://localhost:8080. The backend runs `alembic upgrade head` before it starts.

## Run for development

```bash
docker compose up -d db                  # PostgreSQL on localhost:5432

cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload            # http://localhost:8000/docs

cd ../frontend
npm install
npm run dev                              # http://localhost:5173, proxies /api to :8000
```

## Tests

```bash
cd backend && pytest
cd frontend && npm test
```

## In k8s

- Both images run as non-root users (backend uid 10001, frontend nginx-unprivileged).
- The Gateway sends `/` to the frontend (port 8080) and `/api` to the backend (port 8000).
- The database migration runs as a one-off Job using the backend image: `alembic upgrade head`.
- Probes: backend `/health` and `/ready`, frontend `/healthz`.
