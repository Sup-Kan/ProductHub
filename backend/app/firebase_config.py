# Đọc cấu hình và khởi tạo kết nối Firebase Admin cho backend.

import os
from importlib import import_module

from dotenv import load_dotenv

try:
    firebase_admin = import_module("firebase_admin")
    credentials = import_module("firebase_admin.credentials")
    firestore = import_module("firebase_admin.firestore")
except ModuleNotFoundError as exc:
    if exc.name == "firebase_admin":
        raise ImportError(
            "The firebase-admin package is missing from this Python environment. "
            "Install it with: python -m pip install firebase-admin"
        ) from exc
    raise


# Xác định thư mục backend
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Đọc cấu hình từ file .env
load_dotenv(os.path.join(BASE_DIR, ".env"))


# Khởi tạo hoặc lấy kết nối Firebase hiện có.
def initialize_firebase():
    """Khởi tạo Firebase và trả về Firestore client."""

    credentials_path = os.getenv("FIREBASE_CREDENTIALS")

    if not credentials_path:
        raise ValueError(
            "Chưa khai báo FIREBASE_CREDENTIALS trong file .env"
        )

    if not os.path.isfile(credentials_path):
        raise FileNotFoundError(
            f"Không tìm thấy Service Account: {credentials_path}"
        )

    # Lấy ứng dụng Firebase mặc định nếu đã khởi tạo
    try:
        firebase_app = firebase_admin.get_app()
    except ValueError:
        # Nếu chưa khởi tạo thì tạo ứng dụng mới
        cred = credentials.Certificate(credentials_path)
        firebase_app = firebase_admin.initialize_app(cred)

    return firestore.client(app=firebase_app)
