"""Order endpoints: POST /api/orders, GET /api/orders."""
import random
import string
from datetime import datetime, timezone

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import select

from .. import db as db_module
from ..rules import calc_shipping, calc_total

router = APIRouter()


# ---------------------------------------------------------------------------
# Request / response models
# ---------------------------------------------------------------------------
class CustomerIn(BaseModel):
    name: str
    phone: str
    email: str
    address: str


class LineIn(BaseModel):
    productId: str
    quantity: int


class PlaceOrderRequest(BaseModel):
    customer: CustomerIn
    lines: list[LineIn]


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _gen_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return "TO-" + "".join(random.choices(chars, k=6))


def _validate_customer(c: CustomerIn) -> dict[str, str]:
    """Return dict of field -> error message for any invalid fields."""
    errors: dict[str, str] = {}
    if not c.name.strip():
        errors["name"] = "Vui lòng nhập họ tên"
    if not c.phone.strip():
        errors["phone"] = "Vui lòng nhập số điện thoại"
    if not c.email.strip():
        errors["email"] = "Vui lòng nhập email"
    if not c.address.strip():
        errors["address"] = "Vui lòng nhập địa chỉ"
    return errors


# ---------------------------------------------------------------------------
# POST /api/orders
# ---------------------------------------------------------------------------
@router.post("/api/orders")
def place_order(req: PlaceOrderRequest):
    # 1. Validate customer fields
    errors = _validate_customer(req.customer)
    if errors:
        return JSONResponse(
            status_code=400,
            content={"error": "VALIDATION", "fields": errors},
        )

    with db_module.engine.begin() as conn:  # auto-commit on success, auto-rollback on error
        # 2. Load products and check stock atomically
        out_of_stock_items = []
        lines_data = []

        for line in req.lines:
            row = conn.execute(
                select(db_module.products_table).where(db_module.products_table.c.id == line.productId)
            ).fetchone()

            if row is None or row.stock < line.quantity:
                out_of_stock_items.append({
                    "productId": line.productId,
                    "available": row.stock if row else 0,
                })
            else:
                lines_data.append({
                    "product": row,
                    "quantity": line.quantity,
                })

        # 3. If any line fails stock check, reject the whole order
        if out_of_stock_items:
            return JSONResponse(
                status_code=409,
                content={"error": "OUT_OF_STOCK", "items": out_of_stock_items},
            )

        # 4. Compute totals (backend is source of truth — ignore any client total)
        subtotal = sum(d["product"].price * d["quantity"] for d in lines_data)
        shipping = calc_shipping(subtotal)
        total = calc_total(subtotal)

        # 5. Generate a unique order code (retry on collision, extremely rare)
        for _ in range(10):
            code = _gen_code()
            existing = conn.execute(
                db_module.orders_table.select().where(db_module.orders_table.c.code == code)
            ).fetchone()
            if existing is None:
                break

        # 6. Insert order
        now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        conn.execute(
            db_module.orders_table.insert().values(
                code=code,
                customer_name=req.customer.name.strip(),
                phone=req.customer.phone.strip(),
                email=req.customer.email.strip(),
                address=req.customer.address.strip(),
                subtotal=subtotal,
                shipping=shipping,
                total=total,
                status="new",
                created_at=now,
            )
        )

        # 7. Insert order lines and deduct stock
        for d in lines_data:
            conn.execute(
                db_module.order_lines_table.insert().values(
                    order_code=code,
                    product_id=d["product"].id,
                    product_name=d["product"].name,
                    quantity=d["quantity"],
                    unit_price=d["product"].price,
                )
            )
            conn.execute(
                db_module.products_table.update()
                .where(db_module.products_table.c.id == d["product"].id)
                .values(stock=d["product"].stock - d["quantity"])
            )

    return JSONResponse(
        status_code=201,
        content={"code": code, "total": total, "status": "new"},
    )


# ---------------------------------------------------------------------------
# GET /api/orders  (admin — newest first)
# ---------------------------------------------------------------------------
@router.get("/api/orders")
def list_orders(phone: str | None = None):
    with db_module.engine.connect() as conn:
        q = db_module.orders_table.select().order_by(db_module.orders_table.c.id.desc())
        if phone:
            q = q.where(db_module.orders_table.c.phone == phone)
        order_rows = conn.execute(q).fetchall()

        result = []
        for o in order_rows:
            lines = conn.execute(
                db_module.order_lines_table.select().where(
                    db_module.order_lines_table.c.order_code == o.code
                )
            ).fetchall()
            result.append({
                "code": o.code,
                "customerName": o.customer_name,
                "phone": o.phone,
                "total": o.total,
                "status": o.status,
                "createdAt": o.created_at,
                "lines": [
                    {
                        "productName": l.product_name,
                        "quantity": l.quantity,
                        "unitPrice": l.unit_price,
                    }
                    for l in lines
                ],
                "shipping": o.shipping,
                "subtotal": o.subtotal,
            })
    return result
