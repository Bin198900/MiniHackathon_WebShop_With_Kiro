# Execution Plan — Backend

## Part 1: Infrastructure (DONE)
- [x] pyproject.toml with FastAPI, uvicorn, SQLAlchemy, pytest, httpx
- [x] backend/app/db.py — engine, 5 tables, init_db(), _seed()
- [x] backend/app/main.py — FastAPI app, CORS, StaticFiles /images
- [x] backend/seed.py — reset script for npm run seed
- [x] Verified: 10 products seeded, /api/health 200

## Part 2: Read API (DONE)
- [x] backend/app/routes/products.py — GET /api/meta, /products, /products/{id}
- [x] imageUrl: absolute URL from request.base_url
- [x] 404 on unknown id
- [x] Verified: all 5 HTTP smoke tests pass

## Part 3: Orders API (DONE)
- [x] backend/app/rules.py — calc_shipping, calc_total (single source of truth)
- [x] backend/app/routes/orders.py — POST /api/orders, GET /api/orders
- [x] Atomic transaction: all-or-nothing stock check + deduction
- [x] Returns 201 / 400 VALIDATION / 409 OUT_OF_STOCK per API.md
- [x] backend/tests/test_shipping.py — 10 tests
- [x] backend/tests/test_orders.py — 12 tests
- [x] backend/tests/conftest.py — in-memory SQLite with StaticPool
- [x] Verified: 22/22 pytest pass

## Part 4: Admin Write API (DONE)
- [x] POST /api/products — create, returns 201 + product
- [x] PUT /api/products/{id} — update, 404 if not found
- [x] Verified: app imports OK, all HTTP routes respond correctly
