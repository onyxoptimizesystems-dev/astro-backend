from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status

from app.core.config import Settings, get_settings
from app.core.security import require_internal_key
from app.schemas.parse import ParseRequest, ParseResult
from app.services.parse_service import parse_bytes, parse_from_storage

router = APIRouter(prefix="/v1/parse", tags=["parse"], dependencies=[Depends(require_internal_key)])

# Sync handlers on purpose: parsing is CPU-bound, FastAPI runs them in a thread pool.


@router.post("", response_model=ParseResult, response_model_by_alias=True)
def parse_stored_file(
    body: ParseRequest, settings: Annotated[Settings, Depends(get_settings)]
) -> ParseResult:
    """Parse a plan the app already uploaded to S3 (called by the core API's queue worker)."""
    return parse_from_storage(settings, body.file_key, body.file_type, body.page)


def _read_upload(file: UploadFile, suffix: str, settings: Settings) -> bytes:
    if not (file.filename or "").lower().endswith(suffix):
        raise HTTPException(
            status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, f"Only {suffix} files are accepted here"
        )
    data = file.file.read(settings.max_file_bytes + 1)
    if len(data) > settings.max_file_bytes:
        raise HTTPException(
            status.HTTP_413_CONTENT_TOO_LARGE, f"File exceeds {settings.max_file_mb} MB"
        )
    return data


@router.post("/dxf/upload", response_model=ParseResult, response_model_by_alias=True)
def parse_uploaded_dxf(
    file: Annotated[UploadFile, File(description="A .dxf file")],
    settings: Annotated[Settings, Depends(get_settings)],
) -> ParseResult:
    """Parse a DXF sent directly — for development, testing and the admin panel."""
    return parse_bytes(_read_upload(file, ".dxf", settings), "dxf")


@router.post("/pdf/upload", response_model=ParseResult, response_model_by_alias=True)
def parse_uploaded_pdf(
    file: Annotated[UploadFile, File(description="A vector .pdf floor plan")],
    settings: Annotated[Settings, Depends(get_settings)],
    page: Annotated[int | None, Query(ge=1, le=500)] = None,
) -> ParseResult:
    """Parse a vector PDF sent directly — for development, testing and the admin panel."""
    return parse_bytes(_read_upload(file, ".pdf", settings), "pdf", page)
