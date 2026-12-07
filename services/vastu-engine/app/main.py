import logging

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.api.routes import health, parse, rectify, suggest
from app.core.config import get_settings
from app.core.errors import (
    AIResultError,
    AIUnavailableError,
    FileFetchError,
    ParseError,
    UnsupportedFileError,
)
from app.core.logging import setup_logging

settings = get_settings()
setup_logging(settings.log_level)
log = logging.getLogger("vastu-engine")

app = FastAPI(
    title="Vastu Engine",
    version="0.1.0",
    description="Internal service: turns floor-plan files into a Vastu PlanModel.",
    docs_url=None if settings.is_production else "/docs",
    redoc_url=None,
)
app.include_router(health.router)
app.include_router(parse.router)
app.include_router(rectify.router)
app.include_router(suggest.router)


def _error(status_code: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=status_code, content={"error": {"code": code, "message": message}}
    )


@app.exception_handler(ParseError)
async def on_parse_error(_: Request, exc: ParseError) -> JSONResponse:
    return _error(status.HTTP_422_UNPROCESSABLE_CONTENT, "PARSE_FAILED", str(exc))


@app.exception_handler(UnsupportedFileError)
async def on_unsupported(_: Request, exc: UnsupportedFileError) -> JSONResponse:
    return _error(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_FILE", str(exc))


@app.exception_handler(FileFetchError)
async def on_fetch_error(_: Request, exc: FileFetchError) -> JSONResponse:
    code = status.HTTP_404_NOT_FOUND if exc.not_found else status.HTTP_502_BAD_GATEWAY
    return _error(code, "FILE_FETCH_FAILED", str(exc))


@app.exception_handler(AIUnavailableError)
async def on_ai_unavailable(_: Request, exc: AIUnavailableError) -> JSONResponse:
    return _error(status.HTTP_503_SERVICE_UNAVAILABLE, "AI_UNAVAILABLE", str(exc))


@app.exception_handler(AIResultError)
async def on_ai_result(_: Request, exc: AIResultError) -> JSONResponse:
    return _error(status.HTTP_422_UNPROCESSABLE_CONTENT, "AI_RESULT_UNUSABLE", str(exc))


@app.exception_handler(Exception)
async def on_unexpected(_: Request, exc: Exception) -> JSONResponse:
    log.exception("Unhandled error")
    return _error(
        status.HTTP_500_INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Unexpected parser error"
    )
