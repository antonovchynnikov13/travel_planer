from fastapi import FastAPI
from fastapi.responses import JSONResponse

from routers import projects, places

app = FastAPI(
    title="Travel Planner API",
    description="Manage travel projects and places",
    version="1.0.0",
)

app.include_router(projects.router)
app.include_router(places.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
