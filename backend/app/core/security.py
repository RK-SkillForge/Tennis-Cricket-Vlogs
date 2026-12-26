import hashlib
import hmac
import secrets
from fastapi import HTTPException, status

from app.core.config import get_settings


def generate_host_token() -> str:
    """Generate a cryptographically random host token for creator-only match writes."""
    return secrets.token_urlsafe(24)


def hash_host_token(token: str) -> str:
    """Hash a host token with the app secret so raw tokens are never stored in MongoDB."""
    secret = get_settings().host_token_secret.encode("utf-8")
    return hmac.new(secret, token.encode("utf-8"), hashlib.sha256).hexdigest()


def verify_host_token(match_doc: dict, provided_token: str | None) -> None:
    """Validate X-Host-Token against the stored match host_token_hash."""
    if not provided_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing X-Host-Token header for match mutation.",
        )
    expected_hash = match_doc.get("host_token_hash", "")
    provided_hash = hash_host_token(provided_token)
    if not expected_hash or not hmac.compare_digest(expected_hash, provided_hash):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid X-Host-Token for this match.",
        )
