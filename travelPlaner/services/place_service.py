from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from models.project import ProjectStatus
from models.project_place import ProjectPlace
from repositories.place_repo import PlaceRepository
from repositories.project_repo import ProjectRepository
from services.external_api import get_artwork_by_id

MAX_PLACES_PER_PROJECT = 10


class PlaceService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.project_repo = ProjectRepository(db)
        self.place_repo = PlaceRepository(db)

    async def add_place(self, project_id: int, external_id: str) -> ProjectPlace:
        project = await self.project_repo.get_by_id(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        if len(project.places) >= MAX_PLACES_PER_PROJECT:
            raise HTTPException(
                status_code=400,
                detail=f"Project already has the maximum of {MAX_PLACES_PER_PROJECT} places",
            )

        existing = await self.place_repo.get_by_external_id(project_id, external_id)
        if existing:
            raise HTTPException(
                status_code=400,
                detail=f"Place '{external_id}' is already added to this project",
            )

        api_data = await get_artwork_by_id(external_id)
        place_name = api_data.get("title") or external_id

        place = await self.place_repo.create(project_id, external_id, place_name)
        await self.db.commit()
        await self.db.refresh(place)
        return place

    async def get_place(self, project_id: int, place_id: int) -> ProjectPlace:
        await self._assert_project_exists(project_id)
        place = await self.place_repo.get_by_project_and_id(project_id, place_id)
        if not place:
            raise HTTPException(status_code=404, detail="Place not found")
        return place

    async def list_places(self, project_id: int) -> list[ProjectPlace]:
        await self._assert_project_exists(project_id)
        return await self.place_repo.list_by_project(project_id)

    async def update_place(
        self,
        project_id: int,
        place_id: int,
        notes: str | None,
        is_visited: bool | None,
        unset_notes: bool = False,
    ) -> ProjectPlace:
        place = await self.get_place(project_id, place_id)

        updates = {}
        if notes is not None or unset_notes:
            updates["notes"] = notes
        if is_visited is not None:
            updates["is_visited"] = is_visited

        if updates:
            place = await self.place_repo.update(place, **updates)

            if is_visited:
                await self._complete_project_if_all_visited(project_id)

            await self.db.commit()
            await self.db.refresh(place)

        return place

    async def _assert_project_exists(self, project_id: int) -> None:
        project = await self.project_repo.get_by_id(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

    async def _complete_project_if_all_visited(self, project_id: int) -> None:
        project = await self.project_repo.get_by_id(project_id)
        if project and project.places and all(p.is_visited for p in project.places):
            await self.project_repo.update(project, status=ProjectStatus.completed)
