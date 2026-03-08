from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from routers import projects, places

app = FastAPI(
    title="Travel Planner API",
    description="Manage travel projects and places",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(places.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
