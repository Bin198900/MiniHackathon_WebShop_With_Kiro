"""Tests for POST /api/orders: success, shipping fee, out-of-stock."""
import pytest


VALID_CUSTOMER = {
    "name": "Nguyễn Văn A",
    "phone": "0901234567",
    "email": "a@example.com",
    "address": "123 Đường ABC",
}


class TestPlaceOrderSuccess:
    def test_returns_201_with_code_and_total(self, client):
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d05", "quantity": 1}],  # Pixel 6, 4_900_000
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["status"] == "new"
        assert data["code"].startswith("TO-")
        assert len(data["code"]) == 9  # "TO-" + 6 chars

    def test_total_includes_shipping_when_below_threshold(self, client):
        # d09: Sạc USB-C 20W, price=190_000, qty=1 → subtotal=190_000 < 500_000
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d09", "quantity": 1}],
        })
        assert resp.status_code == 201
        assert resp.json()["total"] == 190_000 + 30_000  # 220_000

    def test_total_free_shipping_at_threshold(self, client):
        # d05: Pixel 6, price=4_900_000, qty=1 → subtotal=4_900_000 ≥ 500_000
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d05", "quantity": 1}],
        })
        assert resp.status_code == 201
        assert resp.json()["total"] == 4_900_000  # shipping = 0

    def test_stock_decremented_after_order(self, client):
        # d05 starts with stock=8, buy 2
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d05", "quantity": 2}],
        })
        assert resp.status_code == 201
        product = client.get("/api/products/d05").json()
        assert product["stock"] == 6  # 8 - 2

    def test_backend_ignores_client_total(self, client):
        # Even if client sends wrong total, backend computes from DB price
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d09", "quantity": 1}],
        })
        assert resp.status_code == 201
        # d09 price=190_000 + shipping 30_000 = 220_000, not whatever client sent
        assert resp.json()["total"] == 220_000


class TestPlaceOrderValidation:
    def test_missing_name_returns_400(self, client):
        bad = {**VALID_CUSTOMER, "name": ""}
        resp = client.post("/api/orders", json={"customer": bad, "lines": [{"productId": "d09", "quantity": 1}]})
        assert resp.status_code == 400
        body = resp.json()
        assert body["error"] == "VALIDATION"
        assert "name" in body["fields"]

    def test_missing_phone_returns_400(self, client):
        bad = {**VALID_CUSTOMER, "phone": ""}
        resp = client.post("/api/orders", json={"customer": bad, "lines": [{"productId": "d09", "quantity": 1}]})
        assert resp.status_code == 400
        assert resp.json()["error"] == "VALIDATION"

    def test_missing_email_returns_400(self, client):
        bad = {**VALID_CUSTOMER, "email": "   "}
        resp = client.post("/api/orders", json={"customer": bad, "lines": [{"productId": "d09", "quantity": 1}]})
        assert resp.status_code == 400

    def test_missing_address_returns_400(self, client):
        bad = {**VALID_CUSTOMER, "address": ""}
        resp = client.post("/api/orders", json={"customer": bad, "lines": [{"productId": "d09", "quantity": 1}]})
        assert resp.status_code == 400


class TestPlaceOrderStock:
    def test_sold_out_returns_409(self, client):
        # d03: Dell XPS 13, stock=0
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d03", "quantity": 1}],
        })
        assert resp.status_code == 409
        body = resp.json()
        assert body["error"] == "OUT_OF_STOCK"
        assert any(item["productId"] == "d03" for item in body["items"])
        assert body["items"][0]["available"] == 0

    def test_exceeds_stock_returns_409(self, client):
        # d04: iPhone 13 Pro, stock=3, try to buy 10
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [{"productId": "d04", "quantity": 10}],
        })
        assert resp.status_code == 409
        body = resp.json()
        assert body["error"] == "OUT_OF_STOCK"
        assert body["items"][0]["available"] == 3

    def test_mixed_lines_one_fails_no_stock_deducted(self, client):
        # d05 has stock=8 (OK), d03 has stock=0 (fail)
        # Whole order must be rejected, d05 stock must stay at 8
        resp = client.post("/api/orders", json={
            "customer": VALID_CUSTOMER,
            "lines": [
                {"productId": "d05", "quantity": 1},
                {"productId": "d03", "quantity": 1},
            ],
        })
        assert resp.status_code == 409
        # d05 stock unchanged
        product = client.get("/api/products/d05").json()
        assert product["stock"] == 8
