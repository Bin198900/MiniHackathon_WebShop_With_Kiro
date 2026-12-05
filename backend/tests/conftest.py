"""Pytest fixtures: isolated in-memory database per test."""
import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

# Signal to the app's lifespan to skip init_db (we seed manually below)
os.environ["TESTING"] = "1"


@pytest.fixture()
def client():
    """TestClient backed by a fresh seeded in-memory SQLite database.

    Uses StaticPool so all connections share the same in-memory database.
    """
    import backend.app.db as db_module

    test_engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    original_engine = db_module.engine
    db_module.engine = test_engine

    # Create tables and seed before the app starts
    db_module.metadata.create_all(test_engine)
    with test_engine.connect() as conn:
        db_module._seed(conn)
        conn.commit()

    from backend.app.main import app

    with TestClient(app, raise_server_exceptions=True) as c:
        yield c

    db_module.engine = original_engine
