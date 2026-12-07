import tempfile
from pathlib import Path

from app.ai.room_suggester import client_for, suggest_rooms
from app.core.config import Settings
from app.core.errors import AIUnavailableError
from app.schemas.suggest import SuggestRequest, SuggestResult
from app.services.storage import download_to


def suggest_from_storage(settings: Settings, req: SuggestRequest) -> SuggestResult:
    if not settings.ai_suggestions_enabled:
        raise AIUnavailableError("AI suggestions are turned off")
    client = client_for(settings)  # fail fast before downloading
    with tempfile.TemporaryDirectory(prefix="vastu-") as tmp:
        dest = Path(tmp) / "rectified.jpg"
        download_to(settings, req.image_key, dest)
        jpeg = dest.read_bytes()
    return suggest_rooms(client, settings, jpeg, req)
