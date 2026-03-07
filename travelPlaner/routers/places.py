from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.place import PlaceInput, PlaceUpdate, PlaceResponse
from services.place_service import PlaceService

router = APIRouter(
    prefix="/api/v1/projects/{project_id}/places", tags=["places"]
)


@router.post("/", response_model=PlaceResponse, status_code=201)
async def add_place(
    project_id: int, body: PlaceInput, db: AsyncSession = Depends(get_db)
):
    return await PlaceService(db).add_place(project_id, body.external_id)


@router.get("/", response_model=list[PlaceResponse])
async def list_places(project_id: int, db: AsyncSession = Depends(get_db)):
    return await PlaceService(db).list_places(project_id)


@router.get("/{place_id}", response_model=PlaceResponse)
async def get_place(
    project_id: int, place_id: int, db: AsyncSession = Depends(get_db)
):
    return await PlaceService(db).get_place(project_id, place_id)


@router.patch("/{place_id}", response_model=PlaceResponse)
async def update_place(
    project_id: int,
    place_id: int,
    body: PlaceUpdate,
    db: AsyncSession = Depends(get_db),
):
    unset_notes = "notes" not in body.model_fields_set or body.notes is None
    return await PlaceService(db).update_place(
        project_id=project_id,
        place_id=place_id,
        notes=body.notes,
        is_visited=body.is_visited,
        unset_notes="notes" in body.model_fields_set and body.notes is None,
    )
