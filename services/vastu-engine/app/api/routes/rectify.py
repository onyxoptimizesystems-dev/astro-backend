from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.core.security import require_internal_key
from app.schemas.rectify import RectifyRequest, RectifyResult
from app.services.rectify_service import rectify_from_storage

router = APIRouter(prefix="/v1", tags=["trace"], dependencies=[Depends(require_internal_key)])


@router.post("/rectify", response_model=RectifyResult, response_model_by_alias=True)
def rectify_photo(
    body: RectifyRequest, settings: Annotated[Settings, Depends(get_settings)]
) -> RectifyResult:
    """Straighten a plan photo from 4 tapped corners + plot size (for trace-over-photo)."""
    return rectify_from_storage(settings, body)
