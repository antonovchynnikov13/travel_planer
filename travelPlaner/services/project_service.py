from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from models.project import Project, ProjectStatus
from repositories.place_repo import PlaceRepository
from repositories.project_repo import ProjectRepository
from services.external_api import get_artwork_by_id


class ProjectService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.project_repo = ProjectRepository(db)
        self.place_repo = PlaceRepository(db)

    async def create_project(
        self,
        name: str,
        description: str | None,
        start_date,
        place_external_ids: list[str] | None = None,
    ) -> Project:
        if place_external_ids is not None:
            if len(place_external_ids) < 1:
                raise HTTPException(
                    status_code=400,
                    detail="A project must have at least 1 place when places are provided",
                )
            if len(place_external_ids) > 10:
                raise HTTPException(
                    status_code=400,
                    detail="A project cannot have more than 10 places",
                )

        project = await self.project_repo.create(name, description, start_date)

        if place_external_ids:
            seen = set()
            for external_id in place_external_ids:
                if external_id in seen:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Duplicate place external_id '{external_id}' in request",
                    )
                seen.add(external_id)
                api_data = await get_artwork_by_id(external_id)
                place_name = api_data.get("title") or external_id
                await self.place_repo.create(project.id, external_id, place_name)

        await self.db.commit()
        return await self.project_repo.get_by_id(project.id)

    async def get_project(self, project_id: int) -> Project:
        project = await self.project_repo.get_by_id(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project

    async def list_projects(self) -> list[Project]:
        return await self.project_repo.list_all()

    async def update_project(
        self,
        project_id: int,
        name: str | None,
        description: str | None,
        start_date,
        unset_fields: set[str] | None = None,
    ) -> Project:
        project = await self.get_project(project_id)
        updates = {}
        if name is not None:
            updates["name"] = name
        if description is not None or (unset_fields and "description" in unset_fields):
            updates["description"] = description
        if start_date is not None or (unset_fields and "start_date" in unset_fields):
            updates["start_date"] = start_date

        if updates:
            await self.project_repo.update(project, **updates)
            await self.db.commit()
        return await self.project_repo.get_by_id(project_id)

    async def delete_project(self, project_id: int) -> None:
        project = await self.get_project(project_id)
        has_visited = any(p.is_visited for p in project.places)
        if has_visited:
            raise HTTPException(
                status_code=400,
                detail="Cannot delete project: one or more places are already marked as visited",
            )
        await self.project_repo.delete(project)
        await self.db.commit()

    async def check_and_complete_project(self, project_id: int) -> None:
        """Mark project as completed if all places are visited."""
        project = await self.project_repo.get_by_id(project_id)
        if project and project.places and all(p.is_visited for p in project.places):
            await self.project_repo.update(project, status=ProjectStatus.completed)
