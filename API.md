# API contract: frontend ↔ backend

- Backend chạy ở `http://localhost:8000`, mọi route JSON có tiền tố `/api`.
- Ảnh sản phẩm do backend serve tĩnh: `GET /images/<tên file>` (map từ `seed/images/`). Trường `image` trả về đã là URL hoàn chỉnh, frontend không tự ghép.
- Tiền là số nguyên VND, frontend format `190.000 ₫`. Tổng tiền, phí ship tính ở backend, frontend chỉ hiển thị.
- Field names: camelCase trong JSON.

## Meta

`GET /api/meta` → categories, grades để render filter và badge:

```json
{
  "categories": [{ "slug": "laptop", "name": "Laptop" }],
  "grades": [{ "code": "A", "name": "Như mới" }]
}
```

## Products

`GET /api/products` → danh sách (search theo tên, lọc category/grade frontend tự làm, chỉ 10 sản phẩm):

```json
[{
  "id": "d01",
  "name": "MacBook Air M1",
  "category": "laptop",
  "grade": "A",
  "battery": 92,
  "price": 14900000,
  "stock": 4,
  "description": "...",
  "imageUrl": "http://localhost:8000/images/macbook-air-m1.jpg"
}]
```

- `battery` là `int | null` (phụ kiện = null). `stock` = 0 nghĩa là hết hàng, frontend hiện "Sold out".
- `GET /api/products/{id}` → một object như trên, 404 nếu không có.

`POST /api/products` (admin thêm), `PUT /api/products/{id}` (admin sửa): body là product object (không kèm `id` khi thêm). `imageUrl` nhận URL hoặc chuỗi rỗng khi chưa có ảnh.

## Orders

`POST /api/orders` — đặt hàng. Frontend gửi:

```json
{
  "customer": { "name": "", "phone": "", "email": "", "address": "" },
  "lines": [{ "productId": "d01", "quantity": 2 }]
}
```

Backend: kiểm tra 4 trường khách bắt buộc, kiểm tra từng line với stock (atomic), tính subtotal + shipping (free từ 500.000 ₫, không thì 30.000 ₫), sinh mã đơn dạng `TO-XXXXXX`, status `new`, trừ stock.

Trả về:

- `201` — tạo xong:
  ```json
  { "code": "TO-A3F9K2", "total": 15150000, "status": "new" }
  ```
- `400` — thiếu/ sai định dạng trường khách:
  ```json
  { "error": "VALIDATION", "fields": { "phone": "Số điện thoại không hợp lệ" } }
  ```
  (10 chữ số bắt đầu 0; email dạng `name@domain.com` — nếu làm extra validate)
- `409` — hết hàng hoặc vượt stock, KHÔNG tạo đơn, KHÔNG trừ stock:
  ```json
  { "error": "OUT_OF_STOCK", "items": [{ "productId": "d03", "available": 0 }] }
  ```

Frontend khi nhận `409`: hiện thông báo theo từng item ("Dell XPS 13 đã hết hàng" / "chỉ còn 2 chiếc") và kéo lại `GET /api/products` để cập nhật stock hiển thị.

`GET /api/orders` (admin) → mới nhất trước:

```json
[{
  "code": "TO-A3F9K2",
  "customerName": "Nguyễn A",
  "phone": "0901234567",
  "total": 15150000,
  "status": "new",
  "createdAt": "2026-12-05T10:00:00Z",
  "lines": [{ "productName": "MacBook Air M1", "quantity": 2, "unitPrice": 14900000 }],
  "shipping": 0,
  "subtotal": 29800000
}]
```

`GET /api/orders?phone=0901234567` (extra: tra cứu đơn của khách).

## Phân công tích hợp

- Nhánh: `feat/frontend` (HuyHoang), `feat/backend` (Bin198900). Một người (HuyHoang) ghép vào `main` bằng merge.
- File chung (`package.json`, `pyproject.toml`, `uv.lock`, cấu hình Playwright/Vitest pytest ở root): Bin198900 phụ trách, frontend chỉ request thay đổi qua chat.
- Mốc ghép lần 1, càng sớm càng tốt: backend có `GET /api/products` + serve ảnh + `POST /api/orders`; frontend có Home → Product → Cart → Checkout → Confirmation. Ghép xong luồng mua rồi mới làm tiếp admin.
