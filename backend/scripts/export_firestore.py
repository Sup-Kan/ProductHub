# Xuất dữ liệu Firestore ra JSON để lưu hoặc sử dụng lại.
"""Xuất collection `products` của Firestore ra database/products.json.

Dùng để tạo dữ liệu mẫu từ Firebase Project hiện tại (giữ đúng tên trường và kiểu dữ liệu).
Script chỉ ĐỌC Firestore, không thay đổi dữ liệu.

    python scripts/export_firestore.py
    python scripts/export_firestore.py --output ../database/products.json --force
"""

import argparse
import json
import os
import sys
from datetime import datetime, timezone

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

DEFAULT_OUTPUT = os.path.join(os.path.dirname(BACKEND_DIR), "database", "products.json")
COLLECTION = "products"


# Chuyển giá trị đặc biệt thành dạng có thể ghi vào JSON.
def json_default(value):
    if isinstance(value, datetime):
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    raise TypeError(f"Kiểu dữ liệu chưa hỗ trợ khi xuất JSON: {type(value).__name__}")


# Đọc tùy chọn và xuất dữ liệu Firestore ra file.
def main(argv=None):
    parser = argparse.ArgumentParser(description="Xuất collection products ra file JSON.")
    parser.add_argument("--output", default=DEFAULT_OUTPUT, help="File JSON đích (mặc định: database/products.json)")
    parser.add_argument("--force", action="store_true", help="Ghi đè file đích nếu đã tồn tại")
    args = parser.parse_args(argv)

    if os.path.exists(args.output) and not args.force:
        print(f"File {args.output} đã tồn tại. Dùng --force để ghi đè.")
        return 2

    try:
        from app.firebase_config import initialize_firebase

        db = initialize_firebase()
        import firebase_admin  # pyright: ignore[reportMissingImports]

        project_id = firebase_admin.get_app().project_id
    except (ValueError, FileNotFoundError, ImportError) as exc:
        print(f"Không thể kết nối Firebase: {exc}")
        return 1

    products = []
    for doc in db.collection(COLLECTION).stream():
        item = {"id": doc.id}
        item.update(doc.to_dict())
        products.append(item)
    products.sort(key=lambda p: (str(p.get("name", "")).lower(), p["id"]))

    try:
        text = json.dumps(products, ensure_ascii=False, indent=2, default=json_default)
    except TypeError as exc:
        print(f"Không thể xuất: {exc}")
        return 1

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(text + "\n")

    print(f"Firebase Project: {project_id}")
    print(f"Đã xuất {len(products)} sản phẩm ra {args.output}")
    print("Hãy mở file kiểm tra lại (xóa thông tin cá nhân, sản phẩm thử nghiệm) trước khi commit lên GitHub.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
