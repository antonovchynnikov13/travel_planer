from datetime import datetime, date

from pydantic import BaseModel, field_validator

from schemas.place import PlaceInput, PlaceResponse


class ProjectCreate(BaseModel):
    name: str
    description: str | None = None
    start_date: date | None = None
    places: list[PlaceInput] | None = None

    @field_validator("name")
    @classmethod
    def name_must_not_be_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Name must not be empty")
        return v.strip()


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    start_date: date | None = None

    @field_validator("name")
    @classmethod
    def name_must_not_be_empty(cls, v: str | None) -> str | None:
        if v is not None and not v.strip():
            raise ValueError("Name must not be empty")
        return v.strip() if v else v


class ProjectResponse(BaseModel):
    id: int
    name: str
    description: str | None
    start_date: date | None
    status: str
    created_at: datetime
    updated_at: datetime
    places: list[PlaceResponse] = []

    model_config = {"from_attributes": True}
