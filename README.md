# ProductHub

**Tiếng Việt** | [English](README.en.md)

Ứng dụng khám phá và quản lý sản phẩm xây dựng bằng React (Vite), Flask và Firebase.
<p align="center">
  <a href="https://www.python.org/"><img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&amp;logoColor=white" /></a>
  <a href="https://flask.palletsprojects.com/"><img alt="Flask" src="https://img.shields.io/badge/Flask-3.1.3-222222?logo=flask&amp;logoColor=white" /></a>
  <a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-19.3.1-087EA4?logo=react&amp;logoColor=white" /></a>
  <a href="https://vite.dev/"><img alt="Vite" src="https://img.shields.io/badge/Vite-8.3.5-646CFF?logo=vite&amp;logoColor=white" /></a>
  <a href="https://firebase.google.com/"><img alt="Firebase" src="https://img.shields.io/badge/Firebase-13.2.0-FFA000?logo=firebase&amp;logoColor=white" /></a>
</p>

## Yêu cầu

- Git
- Node.js 22 LTS (tối thiểu 20.19) và npm
- Python 3.10 trở lên
- Tài khoản Google (gói Firebase miễn phí Spark là đủ)

## Hướng dẫn cài đặt từ đầu đến cuối

### 1. Clone mã nguồn

```bash
git clone <địa-chỉ-repo-GitHub> ProductHub
cd ProductHub
```

### 2. Tạo Firebase Project

Vào [Firebase Console](https://console.firebase.google.com/) và làm lần lượt:

1. **Add project** và đặt tên tùy ý (có thể tắt Google Analytics).
2. **Authentication** > **Get started** > **Sign-in method** > bật **Email/Password**.
3. **Firestore Database** > **Create database** > chọn **Production mode** và một location gần bạn (không đổi được về sau).
4. Trong Firestore, mở tab **Rules**, dán nội dung file [`firestore.rules`](firestore.rules) rồi **Publish**.
5. **Project settings** (biểu tượng bánh răng) > **General** > **Your apps** > đăng ký ứng dụng **Web** (`</>`) và giữ lại đoạn `firebaseConfig`.
6. **Project settings** > **Service accounts** > **Generate new private key** để tải file JSON cho backend. Lưu file ở ngoài thư mục dự án (ví dụ `D:\FirebaseCredentials\`).

### 3. Cài đặt và cấu hình backend

```bash
cd backend
python -m venv .venv
Set-ExecutionPolicy Unrestricted -Scope Process
# Windows (PowerShell):  .venv\Scripts\Activate.ps1
# macOS / Linux:         source .venv/bin/activate
pip install -r requirements.txt
```

Tạo file `backend/.env` từ mẫu (`copy .env.example .env` trên Windows, `cp .env.example .env` trên macOS/Linux) rồi điền đường dẫn **tuyệt đối** tới file Service Account:

```
FIREBASE_CREDENTIALS=D:/FirebaseCredentials/serviceAccountKey.json
```

### 4. Cài đặt và cấu hình frontend

```bash
cd frontend
npm install
```

Tạo `frontend/.env` từ `frontend/.env.example` và điền các giá trị trong `firebaseConfig` ở bước 2.5:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 5. Nhập dữ liệu mẫu

Chạy trong thư mục `backend` (đã kích hoạt môi trường ảo):

```bash
python scripts/seed_firestore.py --dry-run   # kiểm tra file dữ liệu, chưa ghi gì
python scripts/seed_firestore.py             # nhập vào Firestore của bạn
```

Script hiển thị Project ID đang được dùng và yêu cầu bạn nhập lại để xác nhận. Mặc định script **từ chối chạy nếu collection `products` đã có dữ liệu** và không bao giờ xóa dữ liệu. Các tùy chọn: `--skip-existing` (chỉ thêm tài liệu còn thiếu), `--force` (ghi đè tài liệu cùng ID). ID tài liệu ổn định nên chạy lại không tạo bản ghi trùng.

Dữ liệu nằm ở [`database/products.json`](database/products.json), định dạng xem [`database/README.md`](database/README.md).

### 6. Tạo tài khoản và cấp quyền Admin

Ứng dụng chỉ có chức năng **đăng nhập**, chưa có màn hình đăng ký, nên bạn tạo tài khoản bằng một trong hai cách:

- **Cách 1 (khuyên dùng):** Firebase Console > **Authentication** > **Users** > **Add user** (nhập email và mật khẩu).
- **Cách 2:** để script tạo giúp bằng cờ `--create` (script sẽ hỏi mật khẩu, không lưu vào lịch sử lệnh).

Sau đó cấp quyền Admin cho email đó:

```bash
cd backend
python scripts/set_admin.py email-cua-ban@example.com           # tài khoản đã tạo ở Cách 1
python scripts/set_admin.py email-cua-ban@example.com --create  # hoặc tạo mới rồi cấp quyền (Cách 2)
python scripts/check_admin.py email-cua-ban@example.com         # kiểm tra
python scripts/check_admin.py --list                            # liệt kê các Admin
```

Thu hồi quyền: thêm `--revoke`. Người dùng cần **đăng xuất rồi đăng nhập lại** để quyền Admin có hiệu lực.

### 7. Chạy ứng dụng

Mở hai terminal:

```bash
# Terminal 1 - backend (http://127.0.0.1:5000)
cd backend
python run.py

# Terminal 2 - frontend (http://localhost:5173)
cd frontend
npm run dev
```

Mở **http://localhost:5173** (dùng đúng `localhost`, không dùng `127.0.0.1`, vì backend chỉ cho phép origin này).

### 8. Kiểm tra nhanh

- Trang chủ và trang cửa hàng hiển thị danh sách sản phẩm.
- Đăng nhập bằng tài khoản Admin vào `/login`, sau đó mở `/admin`.
- Thêm, sửa, xóa một sản phẩm trong trang quản trị.
- Đăng nhập bằng tài khoản không phải Admin thì không vào được `/admin`.

## Bảo mật

- **Không commit** `.env`, `serviceAccountKey.json` hay bất kỳ file `*firebase-adminsdk*.json` nào (`.gitignore` đã chặn các mẫu này). Nếu lỡ lộ khóa, vào Firebase Console > Service accounts để xóa khóa và tạo khóa mới.
- Firebase Web Config (`VITE_FIREBASE_*`) nằm trong mã frontend nên **không phải bí mật**. Bảo mật dựa vào Authentication, Security Rules và kiểm tra quyền ở backend.
- Khách truy cập chỉ được **đọc** sản phẩm qua API. Thêm, sửa, xóa yêu cầu Firebase ID Token có quyền Admin (backend xác minh).
- `firestore.rules` chặn mọi truy cập trực tiếp từ trình duyệt đến Firestore. Backend dùng Admin SDK nên không bị ảnh hưởng.
- Không đưa email hoặc mật khẩu Admin thật vào mã nguồn hay dữ liệu mẫu.

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp |
|-------------|------------------------|
| Chưa khai báo `FIREBASE_CREDENTIALS` / Không tìm thấy Service Account | Chưa tạo `backend/.env` hoặc đường dẫn sai. Dùng đường dẫn tuyệt đối |
| `auth/invalid-api-key` ở trình duyệt | Chưa điền `frontend/.env`. Sau khi sửa phải khởi động lại `npm run dev` |
| Lỗi CORS | Đang mở `127.0.0.1:5173` thay vì `localhost:5173` |
| Danh sách sản phẩm trống | Chưa chạy `seed_firestore.py`, hoặc sản phẩm có `is_active = false` |
| Đã cấp Admin nhưng `/admin` vẫn bị chặn (403) | Chưa đăng xuất và đăng nhập lại để làm mới token |
| `seed_firestore.py` báo collection đã có dữ liệu | Hành vi bảo vệ mặc định. Dùng `--skip-existing` hoặc `--force` nếu đúng ý |

## Cấu trúc thư mục

```
ProductHub/
├── backend/
│   ├── app/                  # Flask API, xác thực Firebase
│   ├── scripts/
│   │   ├── seed_firestore.py     # nhập dữ liệu mẫu
│   │   ├── export_firestore.py   # xuất dữ liệu từ Firestore ra JSON
│   │   ├── set_admin.py          # cấp/thu hồi quyền Admin theo email
│   │   └── check_admin.py        # kiểm tra quyền Admin
│   ├── .env.example
│   └── requirements.txt
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/        # Quản lý danh mục, sản phẩm và biểu mẫu
│   │   │   ├── products/     # Thẻ, danh sách và bình luận sản phẩm
│   │   │   ├── cart/         # Nút thêm vào giỏ
│   │   │   ├── auth/         # Thành phần đăng nhập và điều hướng
│   │   │   ├── layout/       # Đầu trang và chân trang
│   │   │   ├── library/      # Thao tác thư viện cá nhân
│   │   │   └── shared/       # Ô bảng, phân trang và hộp thoại dùng lại
│   │   ├── contexts/         # Trạng thái dùng chung
│   │   ├── pages/            # Các trang
│   │   ├── services/         # Gọi API
│   │   ├── styles/           # CSS theo chức năng
│   │   └── index.css         # Nạp các tệp CSS
│   └── .env.example
├── database/                 # products.json (dữ liệu mẫu), products.example.json
├── firestore.rules           # Security Rules (khóa truy cập trực tiếp)
├── firebase.json             # (tùy chọn) dùng với Firebase CLI
└── README.md
```

## API

| Phương thức | Đường dẫn | Quyền |
|-------------|-----------|-------|
| GET | `/api/products` | Công khai |
| GET | `/api/products/<id>` | Công khai |
| POST | `/api/products` | Admin |
| PUT | `/api/products/<id>` | Admin |
| DELETE | `/api/products/<id>` | Admin |
