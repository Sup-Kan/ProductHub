# Dữ liệu mẫu

## Định dạng

Mỗi phần tử là một sản phẩm. Các trường khớp với backend (`backend/app/product_service.py`):

| Trường | Bắt buộc | Kiểu |
|--------|----------|------|

| `name` | có | chuỗi, không rỗng |
| `price` | có | số >= 0 |
| `category_id` | có | chuỗi: `phone`, `laptop` hoặc `accessories` |
| `stock` | có | số nguyên >= 0 |
| `description`, `image_url` | không | chuỗi |
| `is_active` | không | `true` / `false` (`false` = ẩn ở trang công khai) |
| `id` | không | ID tài liệu. Nếu thiếu, script tạo từ tên sản phẩm. ID ổn định nên chạy lại không tạo bản ghi trùng |
| `created_at`, `updated_at` | không | chuỗi ISO 8601, nếu thiếu sẽ dùng thời gian máy chủ |

Ba danh mục mặc định là `phone`, `laptop` và `accessories`. Danh mục thêm từ trang quản trị được lưu trong collection `categories` của Firestore.

## Tạo `products.json` từ Firebase của bạn

```bash
cd backend
python scripts/export_firestore.py
```

Mở file kết quả, xóa sản phẩm thử nghiệm và mọi thông tin cá nhân trước khi commit.
