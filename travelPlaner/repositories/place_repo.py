from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models.project_place import ProjectPlace


class PlaceRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(
        self, project_id: int, external_id: str, name: str
    ) -> ProjectPlace:
        place = ProjectPlace(project_id=project_id, external_id=external_id, name=name)
        self.db.add(place)
        await self.db.flush()
        await self.db.refresh(place)
        return place

    async def get_by_id(self, place_id: int) -> ProjectPlace | None:
        result = await self.db.execute(
            select(ProjectPlace).where(ProjectPlace.id == place_id)
        )
        return result.scalar_one_or_none()

    async def get_by_project_and_id(
        self, project_id: int, place_id: int
    ) -> ProjectPlace | None:
        result = await self.db.execute(
            select(ProjectPlace).where(
                ProjectPlace.id == place_id,
                ProjectPlace.project_id == project_id,
            )
        )
        return result.scalar_one_or_none()

    async def get_by_external_id(
        self, project_id: int, external_id: str
    ) -> ProjectPlace | None:
        result = await self.db.execute(
            select(ProjectPlace).where(
                ProjectPlace.project_id == project_id,
                ProjectPlace.external_id == external_id,
            )
        )
        return result.scalar_one_or_none()

    async def list_by_project(self, project_id: int) -> list[ProjectPlace]:
        result = await self.db.execute(
            select(ProjectPlace)
            .where(ProjectPlace.project_id == project_id)
            .order_by(ProjectPlace.id)
        )
        return list(result.scalars().all())

    async def update(self, place: ProjectPlace, **kwargs) -> ProjectPlace:
        for key, value in kwargs.items():
            setattr(place, key, value)
        await self.db.flush()
        await self.db.refresh(place)
        return place
