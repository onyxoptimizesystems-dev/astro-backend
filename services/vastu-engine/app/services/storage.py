import logging
from functools import lru_cache
from pathlib import Path

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import Settings
from app.core.errors import FileFetchError

log = logging.getLogger(__name__)


@lru_cache
def _client(region: str, endpoint: str | None, key_id: str | None, secret: str | None):
    return boto3.client(
        "s3",
        region_name=region,
        endpoint_url=endpoint or None,
        aws_access_key_id=key_id or None,
        aws_secret_access_key=secret or None,  # None → default chain (IAM role on ECS)
        config=Config(
            retries={"max_attempts": 3, "mode": "standard"}, connect_timeout=5, read_timeout=30
        ),
    )


def download_to(settings: Settings, key: str, dest: Path) -> int:
    """Downloads an S3 object to `dest`, enforcing the size limit. Returns bytes."""
    s3 = _client(
        settings.s3_region,
        settings.s3_endpoint,
        settings.s3_access_key_id,
        settings.s3_secret_access_key,
    )
    try:
        head = s3.head_object(Bucket=settings.s3_bucket, Key=key)
        size = int(head["ContentLength"])
        if size > settings.max_file_bytes:
            raise FileFetchError(f"File is {size / 1e6:.1f} MB; limit is {settings.max_file_mb} MB")
        s3.download_file(settings.s3_bucket, key, str(dest))
        return size
    except ClientError as exc:
        code = exc.response.get("Error", {}).get("Code", "")
        if code in ("404", "NoSuchKey", "NotFound"):
            raise FileFetchError(f"File not found in storage: {key}", not_found=True) from exc
        log.exception("S3 error for %s", key)
        raise FileFetchError("Could not read the file from storage") from exc
    except BotoCoreError as exc:
        log.exception("S3 connection error for %s", key)
        raise FileFetchError("Storage is unreachable") from exc


def upload_bytes(settings: Settings, key: str, data: bytes, content_type: str) -> None:
    s3 = _client(
        settings.s3_region,
        settings.s3_endpoint,
        settings.s3_access_key_id,
        settings.s3_secret_access_key,
    )
    try:
        s3.put_object(Bucket=settings.s3_bucket, Key=key, Body=data, ContentType=content_type)
    except (ClientError, BotoCoreError) as exc:
        log.exception("S3 upload failed for %s", key)
        raise FileFetchError("Could not save the corrected image to storage") from exc
