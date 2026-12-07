import logging
import tempfile
import time
from pathlib import Path

from app.core.config import Settings
from app.core.errors import UnsupportedFileError
from app.parsers.dxf.parser import parse_dxf
from app.parsers.pdf.parser import parse_pdf
from app.schemas.parse import FileType, ParseResult
from app.services.storage import download_to

log = logging.getLogger(__name__)

SUPPORTED: dict[str, str] = {"dxf": ".dxf", "pdf": ".pdf"}


def _ensure_supported(file_type: FileType) -> None:
    if file_type not in SUPPORTED:
        raise UnsupportedFileError(
            f"'{file_type}' parsing is not available yet. Supported: {', '.join(SUPPORTED)}. "
            "Enter the plan on the correction screen instead."
        )


def parse_file(file_type: FileType, path: Path, page: int | None = None) -> ParseResult:
    _ensure_supported(file_type)
    started = time.perf_counter()
    result = parse_pdf(path, page) if file_type == "pdf" else parse_dxf(path)
    log.info(
        "parsed %s: %d rooms, confidence %.2f in %.0f ms",
        file_type,
        len(result.model.rooms),
        result.confidence,
        (time.perf_counter() - started) * 1000,
    )
    return result


def parse_from_storage(
    settings: Settings, file_key: str, file_type: FileType, page: int | None = None
) -> ParseResult:
    _ensure_supported(file_type)  # fail before downloading anything
    with tempfile.TemporaryDirectory(prefix="vastu-") as tmp:
        dest = Path(tmp) / f"plan{SUPPORTED[file_type]}"
        download_to(settings, file_key, dest)
        return parse_file(file_type, dest, page)


def parse_bytes(data: bytes, file_type: FileType, page: int | None = None) -> ParseResult:
    _ensure_supported(file_type)
    with tempfile.TemporaryDirectory(prefix="vastu-") as tmp:
        dest = Path(tmp) / f"plan{SUPPORTED[file_type]}"
        dest.write_bytes(data)
        return parse_file(file_type, dest, page)
