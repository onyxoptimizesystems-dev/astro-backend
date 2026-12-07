class ParseError(Exception):
    """The file was read but could not be turned into a usable plan (→ HTTP 422)."""


class UnsupportedFileError(Exception):
    """File type not supported yet (→ HTTP 415)."""


class FileFetchError(Exception):
    """File could not be fetched from storage (→ HTTP 502 / 404)."""

    def __init__(self, message: str, not_found: bool = False):
        super().__init__(message)
        self.not_found = not_found


class AIUnavailableError(Exception):
    """The AI model could not be used: not configured, unreachable, or rate limited (→ 503)."""


class AIResultError(Exception):
    """The model answered but the answer is unusable: refusal, truncated or invalid (→ 422)."""
