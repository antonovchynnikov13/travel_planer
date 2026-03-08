# Travel Planner

A full-stack application for managing travel projects and places.
Backend: **FastAPI** · Database: **SQLite** · Frontend: **Next.js 14 + Tailwind CSS**

---

## Features

- Create/update/delete travel projects
- Add places from the [Art Institute of Chicago API](https://api.artic.edu/docs/)
- Mark places as visited — project auto-completes when all places are visited
- Prevent deletion of projects with visited places
- Max 10 places per project, no duplicates

---

## Quick Start (Docker)

```bash
docker compose up --build
```

- Frontend → http://localhost:3000
- Backend API → http://localhost:8000
- Swagger docs → http://localhost:8000/docs

---

## Local Development

### Backend

**Requirements:** Python 3.12+

```bash
# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env

# Run migrations
alembic upgrade head

# Start server
uvicorn main:app --reload --port 8000
```

### Frontend

**Requirements:** Node.js 20+

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start dev server
npm run dev
```

---

## Environment Variables

### Backend (`.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite+aiosqlite:///./travel_planner.db` | SQLAlchemy database URL |
| `ART_INSTITUTE_API_BASE_URL` | `https://api.artic.edu/api/v1` | Art Institute API base URL |
| `CORS_ORIGINS` | `["http://localhost:3000"]` | Allowed CORS origins (JSON array) |

### Frontend (`.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend API base URL |

---

## API Endpoints

Full interactive docs available at **http://localhost:8000/docs** (Swagger UI).

### Projects

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/projects/` | List all projects |
| `POST` | `/api/v1/projects/` | Create project (optionally with places) |
| `GET` | `/api/v1/projects/{id}` | Get project by ID |
| `PATCH` | `/api/v1/projects/{id}` | Update project |
| `DELETE` | `/api/v1/projects/{id}` | Delete project |

### Places

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/projects/{id}/places/` | List places for a project |
| `POST` | `/api/v1/projects/{id}/places/` | Add place to project |
| `GET` | `/api/v1/projects/{id}/places/{pid}` | Get single place |
| `PATCH` | `/api/v1/projects/{id}/places/{pid}` | Update place (notes / visited) |

### Example: Create project with places

```bash
curl -X POST http://localhost:8000/api/v1/projects/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Paris Trip",
    "description": "Summer 2026",
    "start_date": "2026-06-01",
    "places": [
      {"external_id": "4758"},
      {"external_id": "7988"}
    ]
  }'
```

### Example: Mark place as visited

```bash
curl -X PATCH http://localhost:8000/api/v1/projects/1/places/1 \
  -H "Content-Type: application/json" \
  -d '{"is_visited": true}'
```

---

## Project Structure

```
travelPlaner/
├── main.py              # FastAPI app, CORS, router registration
├── config.py            # Settings (pydantic-settings)
├── database.py          # Async SQLAlchemy engine & session
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── alembic/             # Database migrations
├── models/              # SQLAlchemy ORM models
├── schemas/             # Pydantic request/response schemas
├── repositories/        # Database access layer
├── services/            # Business logic
├── routers/             # FastAPI route handlers
└── frontend/            # Next.js application
    └── src/
        ├── app/         # Pages (App Router)
        ├── components/  # React components
        ├── lib/         # API client
        └── types/       # TypeScript types
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLAlchemy (async), Alembic, httpx |
| Database | SQLite (via aiosqlite) |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Container | Docker, Docker Compose |
