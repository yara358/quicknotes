# QuickNotes (Mini SaaS)

A timed assignment showing full‑stack + DevOps skills. Users can register/login, create notes with tags, list/filter them, and the API exposes `/health` and Prometheus `/metrics`. Redis caches list queries per user+tag. Two API instances run behind an NGINX load balancer.

## Stack
- Frontend: React + Vite (static, served by NGINX image)
- Backend: Node (Express with Nest-like structure), JWT auth
- DB: PostgreSQL
- Cache: Redis
- Orchestration: Docker Compose
- LB: NGINX upstream
- Metrics: prom-client

> Note: For speed, this repo uses a lightweight Express bootstrap while keeping a Nest-like module layout. You can swap to true NestJS if desired without changing containers.

## Quick Start
1. Copy `.env.example` to `.env` and adjust values if needed.
2. Build & run:
   ```bash
   docker compose --env-file .env up --build
   ```
3. App opens at `http://localhost` (frontend). API proxied at `http://localhost/api`.
4. Register then Login, add notes, and filter by tag.

## API
- `GET /api/health` -> `{status: "ok"}`
- `GET /api/metrics` -> Prometheus metrics
- `POST /api/auth/register` -> `{ id, email }`
- `POST /api/auth/login` -> `{ token }`
- `GET /api/notes?tag=<tag>` -> `{ source, items:[...] }` (Redis cached)
- `POST /api/notes` body: `{ title, content, tags:[] }`
- `PUT /api/notes/:id` body: `{ title, content, tags:[] }`
- `DELETE /api/notes/:id`

## Load Balancing & Health
- Upstream: `api1` and `api2`
- Health endpoint: `/health`
- Metrics endpoint: `/metrics`

## Dev Mode
Use `start:dev` in backend package for live reload locally:
```bash
cd backend && npm i && npm run start:dev
```
Then point frontend `VITE_API_BASE` to that URL.

## Tradeoffs
- Chose Express to reduce scaffolding time; retained Nest-like modules for readability.
- Simple SQL + migrations-on-start for speed.
- Minimal UI prioritizing correctness & clarity.

## Makefile (optional)
You can use these commands:
```
build:
	docker compose build

up:
	docker compose --env-file .env up

down:
	docker compose down -v
```
