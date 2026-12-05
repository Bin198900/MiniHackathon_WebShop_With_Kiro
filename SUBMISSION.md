# Submission — Take Ownership Web Shop

## Thành viên

| Vai trò | Họ tên |
|---|---|
| Backend | Phạm Việt Ngữ |
| Frontend | Phan Huy Hoàng |

## Cách chạy

```bash
npm install
npm run dev
```

Mở [http://localhost:5173](http://localhost:5173) trên trình duyệt.

Để reset dữ liệu mẫu:
```bash
npm run seed
```

Để chạy toàn bộ test:
```bash
npm test
```

## Phần đã kiểm chứng

- Trang Home hiển thị 10 sản phẩm mẫu với ảnh, giá, grade badge và phần trăm pin.
- Tìm kiếm theo tên (không phân biệt hoa thường), lọc theo category và grade.
- Trang Product Detail: ảnh, mô tả, giá, grade, pin, tồn kho, chọn số lượng, thêm giỏ.
- Giỏ hàng: đếm số lượng trên header, thay đổi số lượng, xóa dòng, xem tổng + phí ship.
- Checkout: validate 4 trường bắt buộc (tên, SĐT, email, địa chỉ), tạo đơn, hiển thị mã TO-XXXXXX.
- Phí giao hàng: 30.000 ₫ nếu subtotal < 500.000 ₫, miễn phí từ 500.000 ₫.
- Tồn kho giảm đúng sau khi đặt hàng; không thể mua quá tồn hoặc mua hàng hết.
- Admin Products: xem danh sách, thêm và sửa sản phẩm.
- Admin Orders: xem danh sách đơn hàng, mới nhất trước.
- Dữ liệu còn sau khi restart; `npm run seed` reset về dữ liệu mẫu.
- `npm test` (pytest): 22 test pass — shipping rule (10 test) và order/stock rule (12 test).

## Tính năng làm thêm (extras)

- Giỏ hàng lưu qua browser refresh (localStorage).
- Tra cứu đơn hàng theo SĐT: `GET /api/orders?phone=...` — backend đã sẵn, frontend có thể tích hợp.

## Phần chưa hoàn thành

- Validate định dạng SĐT và email ở Checkout (extra).
- Xóa sản phẩm trong admin (extra).
- Đổi trạng thái đơn hàng trong admin (extra).
- Admin overview (doanh thu, số đơn, hàng sắp hết) (extra).
- Sắp xếp sản phẩm theo giá hoặc pin (extra).
- End-to-end Playwright test (e2e/).

## Ghi chú kỹ thuật

- Backend: FastAPI + SQLAlchemy Core + SQLite, port 8000.
- Frontend: React + Vite + TypeScript, port 5173.
- Ảnh phục vụ tại `/images/<filename>` từ `seed/images/`.
- Hợp đồng API được ghi trong `API.md`.
