# Ảnh sản phẩm (`frontend/public/pictures/products/`)

Thư mục này chứa ảnh của từng sản phẩm. **Bỏ file ảnh vào đây chưa đủ để ảnh hiện lên**: mỗi sản phẩm phải có trường `image_url` trỏ tới đúng file. Nếu `image_url` để trống hoặc sai định dạng, trang web im lặng dùng ảnh placeholder (`/pictures/placeholders/product.svg`).

## 1. Cấu trúc thư mục

Nhóm ảnh theo danh mục, hãng và dòng máy:

```
products/
├── phones/
│   └── samsung/galaxy/s26/
│       └── samsung-galaxy-s26.jpg
├── laptops/
└── accessories/
```

Ví dụ ảnh nằm tại:

```
frontend/public/pictures/products/phones/samsung/galaxy/s26/samsung-galaxy-s26.jpg
```

## 2. Quy tắc đặt tên và định dạng file

- Tên file và thư mục: **chữ thường, không dấu, không khoảng trắng**, nối bằng dấu gạch ngang (`-`). Ví dụ `iphone-17-front.webp`, không dùng `iPhone 17 (mới).JPG`.
- Không đưa thông tin cá nhân (email, tên người) vào tên file hay ảnh.
- Định dạng: `.webp`, `.jpg` hoặc `.png`.
- Kích thước gợi ý: cạnh dài từ 800 px trở lên, dung lượng dưới khoảng 300 KB. Ảnh quá nhỏ sẽ bị mờ ở trang chi tiết.
- Nên dùng ảnh nền trắng hoặc nền trong suốt. Trang web hiển thị ảnh bằng `object-fit: contain`, nên ảnh luôn được thu vừa khung và không bị cắt.
- Chỉ dùng ảnh bạn có quyền sử dụng.

## 3. Gắn ảnh vào sản phẩm

Đường dẫn ghi trong `image_url` bắt đầu bằng `/pictures/...` (**không** có chữ `public` hay `frontend`), vì Vite phục vụ thư mục `public/` ngay ở gốc trang:

```
/pictures/products/phones/samsung/galaxy/s26/samsung-galaxy-s26.jpg
```

Có hai cách:

**Cách 1 – Trang Admin (đơn giản nhất)**

1. Đăng nhập tài khoản Admin và vào `/admin`.
2. Bấm **Chỉnh sửa** ở sản phẩm cần gắn ảnh.
3. Điền đường dẫn vào ô `image_url` và lưu.
4. Tải lại trang bằng `Ctrl + F5`.

**Cách 2 – Dữ liệu mẫu (`database/products.json`)**

1. Sửa trường `image_url` của sản phẩm trong `database/products.json`.
2. Trong thư mục `backend` (đã kích hoạt môi trường ảo), chạy:

   ```
   python scripts/seed_firestore.py --force
   ```

   Script mặc định từ chối khi collection `products` đã có dữ liệu. `--force` ghi đè các sản phẩm có cùng ID và không xóa sản phẩm nào khác.

Mỗi sản phẩm cần một `image_url` riêng.

## 4. Giá trị `image_url` hợp lệ và không hợp lệ

| Giá trị `image_url` | Kết quả |
|---|---|
| `/pictures/products/phones/.../samsung-galaxy-s26.jpg` | Hiện ảnh |
| `pictures/products/...` (không có `/` ở đầu) | Hiện ảnh |
| `https://...` (link ảnh trên mạng) | Hiện ảnh (phụ thuộc trang chứa ảnh, nên ưu tiên ảnh nội bộ) |
| Để trống hoặc `""` | Placeholder |
| `public/pictures/...` | Placeholder |
| `./pictures/...` | Placeholder |
| Chỉ có tên file (`samsung-galaxy-s26.jpg`) | Placeholder |
| `products/phones/...` (thiếu `pictures/`) | Placeholder |
| Đường dẫn ổ đĩa (`D:\...`) | Placeholder |
| Sai chữ hoa/thường so với tên file thật | Placeholder (hoặc chạy được trên Windows nhưng lỗi khi triển khai) |

## 5. Kiểm tra nhanh khi ảnh không hiện

1. Mở trực tiếp trong trình duyệt, ví dụ:

   ```
   http://localhost:5173/pictures/products/phones/samsung/galaxy/s26/samsung-galaxy-s26.jpg
   ```

   - Thấy ảnh: file đã đúng chỗ. Lỗi nằm ở giá trị `image_url` của sản phẩm, hãy so với bảng ở mục 4.
   - Không thấy ảnh (404): sai đường dẫn, sai tên hoặc sai chữ hoa/thường của file.
2. Kiểm tra `image_url` đã được lưu trong Admin (không còn trống).
3. Tải lại trang bằng `Ctrl + F5` để bỏ bộ nhớ đệm của trình duyệt.

## 6. Lưu ý

- Mọi file trong `public/` đều **công khai**: ai biết đường dẫn đều mở được, và file được đóng gói cùng bản build. Không đặt ảnh hay tài liệu riêng tư ở đây.
- Khi triển khai lên máy chủ Linux, tên file **phân biệt chữ hoa/thường**. Giữ tên toàn chữ thường để tránh lỗi.