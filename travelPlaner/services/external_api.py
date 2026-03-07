import httpx
from fastapi import HTTPException

from config import settings


async def get_artwork_by_id(external_id: str) -> dict:
    """
    Fetch artwork from Art Institute of Chicago API by numeric ID.
    Returns dict with at least {id, title}.
    Raises HTTP 404 if not found, 502 if API is unavailable.
    """
    url = f"{settings.ART_INSTITUTE_API_BASE_URL}/artworks/{external_id}"
    params = {"fields": "id,title"}

    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            response = await client.get(url, params=params)
        except httpx.RequestError:
            raise HTTPException(
                status_code=502,
                detail="Could not reach Art Institute of Chicago API",
            )

    if response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail=f"Artwork with id '{external_id}' not found in Art Institute of Chicago API",
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Art Institute of Chicago API returned an unexpected error",
        )

    data = response.json().get("data", {})
    return data
