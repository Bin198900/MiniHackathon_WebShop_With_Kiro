"""Database setup: engine, tables, and auto-seed on first run."""
import json
import os
from pathlib import Path

from sqlalchemy import (
    Column,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
)

# ---------------------------------------------------------------------------
# Engine
# ---------------------------------------------------------------------------
DB_PATH = os.environ.get("DB_PATH", str(Path(__file__).parent.parent.parent / "data.db"))
engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()

# ---------------------------------------------------------------------------
# Tables
# ---------------------------------------------------------------------------
products_table = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=False, default=""),
    Column("image", String, nullable=True),  # relative path from seed/
)

categories_table = Table(
    "categories",
    metadata,
    Column("slug", String, primary_key=True),
    Column("name", String, nullable=False),
)

grades_table = Table(
    "grades",
    metadata,
    Column("code", String, primary_key=True),
    Column("name", String, nullable=False),
)

orders_table = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String, unique=True, nullable=False),
    Column("customer_name", String, nullable=False),
    Column("phone", String, nullable=False),
    Column("email", String, nullable=False),
    Column("address", String, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="new"),
    Column("created_at", String, nullable=False),
)

order_lines_table = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String, nullable=False),
    Column("product_id", String, nullable=False),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


# ---------------------------------------------------------------------------
# Init: create tables + seed if products table is empty
# ---------------------------------------------------------------------------
SEED_PATH = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"


def init_db() -> None:
    metadata.create_all(engine)
    with engine.connect() as conn:
        count = conn.execute(products_table.select()).rowcount
        # rowcount on SELECT is unreliable on some drivers; use fetchall
        rows = conn.execute(products_table.select()).fetchall()
        if len(rows) == 0:
            _seed(conn)
            conn.commit()


def _seed(conn) -> None:
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))

    conn.execute(categories_table.delete())
    conn.execute(grades_table.delete())
    conn.execute(products_table.delete())

    for cat in data["categories"]:
        conn.execute(categories_table.insert().values(slug=cat["slug"], name=cat["name"]))

    for grade in data["grades"]:
        conn.execute(grades_table.insert().values(code=grade["code"], name=grade["name"]))

    for p in data["products"]:
        conn.execute(
            products_table.insert().values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description", ""),
                image=p.get("image"),
            )
        )
