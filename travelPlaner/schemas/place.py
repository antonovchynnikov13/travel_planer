from datetime import datetime

from pydantic import BaseModel


class PlaceInput(BaseModel):
    external_id: str


class PlaceUpdate(BaseModel):
    notes: str | None = None
    is_visited: bool | None = None


class PlaceResponse(BaseModel):
    id: int
    project_id: int
    external_id: str
    name: str
    notes: str | None
    is_visited: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
