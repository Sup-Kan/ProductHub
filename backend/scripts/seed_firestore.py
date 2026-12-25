# Đọc dữ liệu mẫu, chuẩn bị tài liệu và nhập vào Firestore theo tùy chọn dòng lệnh.
"""Nhập dữ liệu mẫu (database/products.json) vào Firestore của CHÍNH BẠN.

Script chỉ dùng Firebase Project nằm trong file Service Account mà bạn khai báo
ở backend/.env (FIREBASE_CREDENTIALS). Script KHÔNG BAO GIỜ xóa dữ liệu.

Cách dùng (chạy trong thư mục backend, đã kích hoạt môi trường ảo):

    python scripts/seed_firestore.py --dry-run          # chỉ kiểm tra, không cần Firebase
    python scripts/seed_firestore.py                    # nhập vào collection trống
    python scripts/seed_firestore.py --skip-existing    # chỉ thêm tài liệu còn thiếu
    python scripts/seed_firestore.py --force            # ghi đè tài liệu cùng ID

Mặc định script từ chối chạy nếu collection `products` đã có dữ liệu.
"""

import argparse
import json
import os
import re
import sys
import unicodedata
from datetime import datetime

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

DEFAULT_FILE = os.path.join(os.path.dirname(BACKEND_DIR), "database", "products.json")
COLLECTION = "products"
BATCH_SIZE = 400

# Khớp với các trường mà backend (app/product_service.py) đang sử dụng
KNOWN_FIELDS = {
    "name", "brand", "price", "category_id", "description", "introduction", "specifications", "reference_url", "reference_note", "image_url",
    "stock", "is_active", "created_at", "updated_at",
}
TIMESTAMP_FIELDS = ("created_at", "updated_at")

SPEC_LABELS = {
    "ram": "RAM", "storage": "Bộ nhớ", "screen": "Màn hình", "os": "Hệ điều hành",
    "battery": "Pin", "weight": "Trọng lượng", "chip": "Chip", "camera": "Camera",
    "cpu": "CPU", "gpu": "GPU", "connectivity": "Kết nối", "type": "Loại",
    "charging": "Sạc", "anc": "Chống ồn", "ports": "Cổng kết nối",
    "water_resistance": "Kháng nước", "dpi": "DPI", "compatibility": "Tương thích",
    "capacity": "Dung lượng", "material": "Chất liệu", "polling_rate": "Tần số phản hồi",
    "layout": "Bố cục", "switch": "Switch", "power": "Công suất", "technology": "Công nghệ",
    "protocol": "Giao thức", "output_power": "Công suất đầu ra", "safety": "An toàn",
    "data_speed": "Tốc độ dữ liệu", "cable_length": "Chiều dài cáp", "protection": "Bảo vệ",
    "zipper": "Khóa kéo", "compartments": "Ngăn chứa", "interface": "Giao diện kết nối",
    "read_speed": "Tốc độ đọc", "write_speed": "Tốc độ ghi", "durability": "Độ bền",
}


# Chuyển văn bản thành chuỗi dùng làm ID.
def slugify(text):
    """'Điện thoại Samsung S26' -> 'dien-thoai-samsung-s26' (ổn định giữa các lần chạy)."""
    text = text.replace("đ", "d").replace("Đ", "D")
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


# Tạo ID ổn định cho sản phẩm mẫu.
def doc_id_for(item):
    """ID tài liệu ổn định: dùng trường `id` nếu có, ngược lại tạo từ tên sản phẩm."""
    raw = item.get("id")
    if raw is not None and str(raw).strip():
        doc_id = str(raw).strip()
    else:
        name = item.get("name")
        doc_id = slugify(name) if isinstance(name, str) else ""
    if not doc_id or "/" in doc_id or doc_id in (".", "..") or re.fullmatch(r"__.*__", doc_id):
        raise ValueError(f"Không tạo được ID hợp lệ cho sản phẩm: {item.get('name')!r}")
    return doc_id


# Đọc thời gian từ dữ liệu mẫu.
def parse_timestamp(value):
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        try:
            return datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
        except ValueError as exc:
            raise ValueError(f"Thời gian không hợp lệ: {value!r}") from exc
    raise ValueError(f"Thời gian không hợp lệ: {value!r}")


# Chuẩn bị dữ liệu sản phẩm để ghi vào Firestore.
def build_document(item, server_timestamp):
    """Kiểm tra theo đúng quy tắc của backend và trả về (doc_id, dữ liệu, cảnh báo)."""
    if not isinstance(item, dict):
        raise ValueError("Mỗi sản phẩm phải là một object JSON")

    doc_id = doc_id_for(item)
    data = {k: v for k, v in item.items() if k != "id"}
    warnings = []

    if "specs" in data:
        specs = data.pop("specs")
        if not isinstance(specs, dict) or any(not isinstance(value, str) for value in specs.values()):
            raise ValueError("specs phải là object chứa các giá trị chuỗi")
        data["specifications"] = "\n".join(
            f"{SPEC_LABELS.get(key, key)}: {value}" for key, value in specs.items()
        )

    for field in ("name", "price", "category_id", "stock"):
        if field not in data:
            raise ValueError(f"Thiếu trường bắt buộc: {field}")

    if not isinstance(data["name"], str) or not data["name"].strip():
        raise ValueError("Tên sản phẩm không được để trống")
    data["name"] = data["name"].strip()

    price = data["price"]
    if isinstance(price, bool) or not isinstance(price, (int, float)) or price < 0:
        raise ValueError("Giá sản phẩm phải là số không âm")

    stock = data["stock"]
    if isinstance(stock, bool) or not isinstance(stock, int) or stock < 0:
        raise ValueError("Tồn kho phải là số nguyên không âm")

    if not isinstance(data["category_id"], str) or not data["category_id"].strip():
        raise ValueError("category_id phải là chuỗi không rỗng")

    for field in ("brand", "description", "introduction", "specifications", "reference_url", "reference_note", "image_url"):
        if field in data and not isinstance(data[field], str):
            raise ValueError(f"Trường {field} phải là chuỗi")
    if "is_active" in data and not isinstance(data["is_active"], bool):
        raise ValueError("is_active phải là true/false")

    for field in TIMESTAMP_FIELDS:
        data[field] = parse_timestamp(data[field]) if data.get(field) else server_timestamp

    extra = sorted(set(data) - KNOWN_FIELDS)
    if extra:
        warnings.append(f"{doc_id}: giữ nguyên trường lạ {', '.join(extra)}")

    return doc_id, data, warnings


# Đọc danh sách sản phẩm từ file JSON.
def load_products(path):
    if not os.path.isfile(path):
        raise FileNotFoundError(
            f"Không tìm thấy {path}\n"
            "Hãy tạo file này bằng `python scripts/export_firestore.py` "
            "hoặc dùng --file database/products.example.json để thử."
        )
    with open(path, encoding="utf-8") as handle:
        content = json.load(handle)
    if isinstance(content, dict):
        content = content.get("products")
    if not isinstance(content, list):
        raise ValueError("File JSON phải là một mảng sản phẩm (hoặc {\"products\": [...]})")
    return content


# Chuẩn bị các tài liệu sản phẩm trước khi nhập.
def prepare(items, server_timestamp):
    documents, warnings, seen = {}, [], set()
    for index, item in enumerate(items, start=1):
        try:
            doc_id, data, warns = build_document(item, server_timestamp)
        except ValueError as exc:
            raise ValueError(f"Sản phẩm #{index}: {exc}") from exc
        if doc_id in seen:
            raise ValueError(f"Sản phẩm #{index}: trùng ID '{doc_id}'")
        seen.add(doc_id)
        documents[doc_id] = data
        warnings.extend(warns)
    return documents, warnings


# Đọc tùy chọn và chạy quá trình nhập dữ liệu.
def main(argv=None):
    parser = argparse.ArgumentParser(description="Nhập dữ liệu mẫu vào Firestore (không bao giờ xóa dữ liệu).")
    parser.add_argument("--file", default=DEFAULT_FILE, help="File JSON nguồn (mặc định: database/products.json)")
    parser.add_argument("--dry-run", action="store_true", help="Chỉ kiểm tra dữ liệu, không kết nối Firebase")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--skip-existing", action="store_true", help="Chỉ thêm tài liệu chưa có ID trong Firestore")
    mode.add_argument("--force", action="store_true", help="Ghi đè tài liệu có cùng ID (không xóa tài liệu khác)")
    mode.add_argument("--update-content", action="store_true", help="Cập nhật mô tả, giới thiệu và thông số của sản phẩm đã có ID")
    parser.add_argument("--yes", action="store_true", help="Bỏ qua bước nhập lại Project ID để xác nhận")
    args = parser.parse_args(argv)

    try:
        items = load_products(args.file)
        documents, warnings = prepare(items, "<SERVER_TIMESTAMP>" if args.dry_run else _server_timestamp())
    except (FileNotFoundError, ValueError, json.JSONDecodeError) as exc:
        print(f"Lỗi dữ liệu: {exc}")
        return 1

    for warning in warnings:
        print(f"Cảnh báo: {warning}")
    print(f"Đã kiểm tra {len(documents)} sản phẩm từ {args.file}")

    if args.dry_run:
        for doc_id, data in documents.items():
            print(f"  - {doc_id}: {data['name']} ({data['category_id']}, tồn kho {data['stock']})")
        print("Dry-run: chưa ghi gì vào Firestore.")
        return 0

    try:
        from app.firebase_config import initialize_firebase

        db = initialize_firebase()
        import firebase_admin # pyright: ignore[reportMissingImports]

        project_id = firebase_admin.get_app().project_id
    except (ValueError, FileNotFoundError, ImportError) as exc:
        print(f"Không thể kết nối Firebase: {exc}")
        return 1

    existing = {doc.id for doc in db.collection(COLLECTION).select([]).stream()}
    print(f"Firebase Project: {project_id} | collection '{COLLECTION}' đang có {len(existing)} tài liệu")

    if existing and not (args.skip_existing or args.force or args.update_content):
        print(
            "Dừng lại: collection đã có dữ liệu. Dùng --skip-existing để chỉ thêm tài liệu còn thiếu, "
            "hoặc --force để ghi đè các tài liệu cùng ID. Script không bao giờ xóa dữ liệu."
        )
        return 2

    if args.update_content:
        content_fields = ("brand", "description", "introduction", "specifications", "reference_url", "reference_note")
        to_write = {
            key: {field: value[field] for field in content_fields if field in value}
            for key, value in documents.items() if key in existing
        }
        to_write = {key: value for key, value in to_write.items() if value}
    else:
        to_write = {k: v for k, v in documents.items() if not (args.skip_existing and k in existing)}
    skipped = len(documents) - len(to_write)
    overwritten = sum(1 for k in to_write if k in existing)
    if args.update_content:
        print(f"Sẽ cập nhật nội dung {len(to_write)} sản phẩm đã có ID (bỏ qua {skipped}).")
    else:
        print(f"Sẽ ghi {len(to_write)} tài liệu (bỏ qua {skipped}, ghi đè {overwritten}).")

    if not to_write:
        print("Không có gì để ghi.")
        return 0

    if not args.yes:
        try:
            answer = input(f"Nhập đúng Project ID '{project_id}' để xác nhận: ").strip()
        except EOFError:
            answer = ""
        if answer != project_id:
            print("Project ID không khớp, đã hủy.")
            return 3

    items_list = list(to_write.items())
    for start in range(0, len(items_list), BATCH_SIZE):
        batch = db.batch()
        for doc_id, data in items_list[start:start + BATCH_SIZE]:
            reference = db.collection(COLLECTION).document(doc_id)
            if args.update_content:
                batch.update(reference, {**data, "updated_at": _server_timestamp()})
            else:
                batch.set(reference, data)
        batch.commit()

    if args.update_content:
        print(f"Hoàn tất: đã cập nhật nội dung {len(to_write)} sản phẩm trong '{COLLECTION}'.")
    else:
        print(f"Hoàn tất: đã ghi {len(to_write)} sản phẩm vào '{COLLECTION}'.")
    return 0


# Lấy giá trị thời gian máy chủ.
def _server_timestamp():
    from google.cloud import firestore

    return firestore.SERVER_TIMESTAMP


if __name__ == "__main__":
    sys.exit(main())
