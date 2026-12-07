from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.core.security import require_internal_key
from app.schemas.suggest import SuggestRequest, SuggestResult
from app.services.suggest_service import suggest_from_storage

router = APIRouter(prefix="/v1", tags=["trace"], dependencies=[Depends(require_internal_key)])


@router.post("/suggest-rooms", response_model=SuggestResult, response_model_by_alias=True)
def suggest(
    body: SuggestRequest, settings: Annotated[Settings, Depends(get_settings)]
) -> SuggestResult:
    """Claude vision proposes rooms/fixtures/entrance/north on a straightened plan image."""
    return suggest_from_storage(settings, body)
