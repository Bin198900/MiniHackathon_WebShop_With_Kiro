"""Product endpoints: GET /api/meta, GET /api/products, GET /api/products/{id},
POST /api/products, PUT /api/products/{id}."""
import uuid
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import select

from .. import db as db_module

router = APIRouter()


# ---------------------------------------------------------------------------
# Request model
# ---------------------------------------------------------------------------
class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None
    price: int
    stock: int
    description: str
    imageUrl: str  # full URL or empty string from frontend


def _image_url(request: Request, image: str | None) -> str:
    """Convert seed-relative image path to absolute URL the frontend can use."""
    if not image:
        return ""
    # image is like "images/macbook-air-m1.jpg"
    # backend serves /images/<filename> via StaticFiles
    filename = image.split("/")[-1]
    base = str(request.base_url).rstrip("/")
    return f"{base}/images/{filename}"


def _row_to_dict(row, request: Request) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "imageUrl": _image_url(request, row.image),
    }


@router.get("/api/meta")
def get_meta():
    with db_module.engine.connect() as conn:
        cats = conn.execute(select(db_module.categories_table)).fetchall()
        grades = conn.execute(select(db_module.grades_table)).fetchall()
    return {
        "categories": [{"slug": r.slug, "name": r.name} for r in cats],
        "grades": [{"code": r.code, "name": r.name} for r in grades],
    }


@router.get("/api/products")
def list_products(request: Request):
    with db_module.engine.connect() as conn:
        rows = conn.execute(select(db_module.products_table)).fetchall()
    return [_row_to_dict(r, request) for r in rows]


@router.get("/api/products/{product_id}")
def get_product(product_id: str, request: Request):
    with db_module.engine.connect() as conn:
        row = conn.execute(
            select(db_module.products_table).where(db_module.products_table.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return _row_to_dict(row, request)


# ---------------------------------------------------------------------------
# Admin write endpoints
# ---------------------------------------------------------------------------
def _imageurl_to_path(image_url: str) -> str | None:
    """Convert absolute URL back to seed-relative path for storage, or None."""
    if not image_url:
        return None
    # e.g. "http://localhost:8000/images/foo.jpg" → "images/foo.jpg"
    if "/images/" in image_url:
        filename = image_url.split("/images/")[-1]
        return f"images/{filename}"
    return None


@router.post("/api/products", status_code=201)
def create_product(data: ProductIn, request: Request):
    new_id = "p" + uuid.uuid4().hex[:8]
    with db_module.engine.begin() as conn:
        conn.execute(
            db_module.products_table.insert().values(
                id=new_id,
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                description=data.description,
                image=_imageurl_to_path(data.imageUrl),
            )
        )
        row = conn.execute(
            select(db_module.products_table).where(db_module.products_table.c.id == new_id)
        ).fetchone()
    return _row_to_dict(row, request)


@router.put("/api/products/{product_id}")
def update_product(product_id: str, data: ProductIn, request: Request):
    with db_module.engine.begin() as conn:
        existing = conn.execute(
            select(db_module.products_table).where(db_module.products_table.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            db_module.products_table.update()
            .where(db_module.products_table.c.id == product_id)
            .values(
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                description=data.description,
                image=_imageurl_to_path(data.imageUrl),
            )
        )
        row = conn.execute(
            select(db_module.products_table).where(db_module.products_table.c.id == product_id)
        ).fetchone()
    return _row_to_dict(row, request)
