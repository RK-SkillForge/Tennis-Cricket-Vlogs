from types import SimpleNamespace
from unittest.mock import AsyncMock

from fastapi.testclient import TestClient
from pymongo.errors import AutoReconnect

from app import main


def _client(monkeypatch, database_command: AsyncMock) -> TestClient:
    async def connect_db():
        return object()

    async def no_op(*args):
        return None

    monkeypatch.setattr(main, "connect_db", connect_db)
    monkeypatch.setattr(main, "seed_default_config", no_op)
    monkeypatch.setattr(main, "seed_default_challenges", no_op)
    monkeypatch.setattr(main, "close_db", no_op)
    monkeypatch.setattr(
        main,
        "get_database",
        lambda: SimpleNamespace(command=database_command),
    )
    return TestClient(main.create_app())


def test_health_reports_backend_and_database_running(monkeypatch):
    database_command = AsyncMock(return_value={"ok": 1})
    client = _client(monkeypatch, database_command)

    with client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "backend": "running",
        "database": "connected",
    }
    database_command.assert_awaited_once_with("ping")


def test_health_reports_database_unavailable(monkeypatch):
    database_command = AsyncMock(side_effect=AutoReconnect("MongoDB unavailable"))
    client = _client(monkeypatch, database_command)

    with client:
        response = client.get("/health")

    assert response.status_code == 503
    assert response.json()["detail"] == {
        "status": "error",
        "backend": "running",
        "database": "unavailable",
    }
