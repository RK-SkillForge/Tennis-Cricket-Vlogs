from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.database import close_db, connect_db, get_database
from app.core.logging import configure_logging, get_logger
from app.core.rate_limit import limiter
from app.services.challenge_service import seed_default_challenges
from app.services.config_service import seed_default_config

logger = get_logger("main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Connect MongoDB, ensure indexes, and seed default platform config & challenges."""
    db = await connect_db()
    await seed_default_config(db)
    await seed_default_challenges(db)
    logger.info("event=startup_complete database_connected=true")
    try:
        yield
    finally:
        await close_db()
        logger.info("event=shutdown_complete")


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application."""
    configure_logging()
    settings = get_settings()
    app = FastAPI(
        title="Tennis Cricket Vlogs — Challenges API",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("event=unhandled_error path=%s method=%s", request.url.path, request.method)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error."},
        )

    app.add_middleware(SlowAPIMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-Host-Token"],
    )

    @app.get("/", tags=["Status"])
    @limiter.exempt
    async def root_status(request: Request) -> dict[str, str]:
        """Root status endpoint showing backend and MongoDB connectivity."""
        return await health_check(request)

    @app.get("/health", tags=["Health"])
    @limiter.exempt
    async def health_check(request: Request) -> dict[str, str]:
        """Report API liveness and verify MongoDB connectivity."""
        try:
            await get_database().command("ping")
        except (PyMongoError, RuntimeError) as exc:
            logger.warning("event=health_check_failed error=%s", type(exc).__name__)
            raise HTTPException(
                status_code=503,
                detail={
                    "status": "error",
                    "backend": "running",
                    "database": "unavailable",
                },
            ) from exc

        return {"status": "ok", "backend": "running", "database": "connected"}

    app.include_router(api_router)
    return app


app = create_app()
