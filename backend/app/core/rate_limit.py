from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import get_settings


def get_client_ip(request: Request) -> str:
    """Extract client IP behind Cloudflare/Render proxies without trusting spoofed left-side headers."""
    cf_ip = request.headers.get("cf-connecting-ip")
    if cf_ip and cf_ip.strip():
        return cf_ip.strip()
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        parts = [part.strip() for part in forwarded_for.split(",") if part.strip()]
        if parts:
            return parts[-1]
    return get_remote_address(request)


limiter = Limiter(
    key_func=get_client_ip,
    default_limits=["60/minute"],
    storage_uri=get_settings().rate_limit_storage_uri,
)
