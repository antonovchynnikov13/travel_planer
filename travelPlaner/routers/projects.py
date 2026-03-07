from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from services.project_service import ProjectService

router = APIRouter(prefix="/api/v1/projects", tags=["projects"])


@router.post("/", response_model=ProjectResponse, status_code=201)
async def create_project(body: ProjectCreate, db: AsyncSession = Depends(get_db)):
    service = ProjectService(db)
    place_ids = [p.external_id for p in body.places] if body.places else None
    return await service.create_project(
        name=body.name,
        description=body.description,
        start_date=body.start_date,
        place_external_ids=place_ids,
    )


@router.get("/", response_model=list[ProjectResponse])
async def list_projects(db: AsyncSession = Depends(get_db)):
    return await ProjectService(db).list_projects()


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: int, db: AsyncSession = Depends(get_db)):
    return await ProjectService(db).get_project(project_id)


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: int, body: ProjectUpdate, db: AsyncSession = Depends(get_db)
):
    service = ProjectService(db)
    unset = {k for k, v in body.model_dump().items() if v is None}
    return await service.update_project(
        project_id=project_id,
        name=body.name,
        description=body.description,
        start_date=body.start_date,
        unset_fields=unset,
    )


@router.delete("/{project_id}", status_code=204)
async def delete_project(project_id: int, db: AsyncSession = Depends(get_db)):
    await ProjectService(db).delete_project(project_id)
