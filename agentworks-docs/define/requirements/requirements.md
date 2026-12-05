# Requirements — Backend (Lean)

## Intent
Build a FastAPI backend that serves the Take Ownership web shop API as defined in API.md and docs/requirements.md.

## Scope (backend only)
- FastAPI app on port 8000
- SQLite via SQLAlchemy Core (no raw SQL)
- Auto-seed from seed/seed-products.json on first run
- Serve seed/images/ at /images/<filename>
- API endpoints per API.md contract

## Functional Requirements
1. `GET /api/meta` — categories and grades
2. `GET /api/products` — all products with imageUrl
3. `GET /api/products/{id}` — single product, 404 if not found
4. `POST /api/products` — admin create (returns 201 + product)
5. `PUT /api/products/{id}` — admin update
6. `POST /api/orders` — place order: validate customer, check stock atomically, compute shipping, deduct stock, return 201/400/409
7. `GET /api/orders` — admin list, newest first; supports ?phone= query

## Business Rules
- Shipping: 30.000 ₫ if subtotal < 500.000 ₫, else 0
- Backend is source of truth for prices and totals
- Stock deduction and order creation are atomic; partial failure rejects whole order
- Battery required for laptop/phone/tablet; null for accessory
- Money: integer VND

## Non-Functional
- Stack fixed: Python 3.12, uv, FastAPI, SQLAlchemy Core, SQLite
- Local only, no deployment needed
- Tests: pytest for shipping rule and stock rule
