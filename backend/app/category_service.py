# Xử lý dữ liệu danh mục trong Firestore, gồm đọc, thêm, đổi tên và xóa.
import re
import unicodedata

from google.api_core.exceptions import AlreadyExists
from google.cloud.firestore_v1.base_query import FieldFilter

DEFAULT_CATEGORIES = {
    "phone": "Điện thoại",
    "laptop": "Laptop",
    "accessories": "Phụ kiện",
}

# Lấy danh sách danh mục và bổ sung trường còn thiếu.
# Luồng đồng bộ danh mục
# 1. Đọc các tài liệu trong collection categories.
# 2. Bổ sung trường còn thiếu và tạo danh mục mặc định chưa tồn tại.
# 3. Trả danh sách cho route để gửi về frontend.
def get_categories(db):
    # Bổ sung trường còn thiếu và giữ nguyên dữ liệu đã có.
    # Đọc danh mục hiện có và bổ sung trường còn thiếu.
    collection = db.collection("categories")
    categories = {}
    for doc in collection.stream():
        data = doc.to_dict() or {}
        if data.get("deleted"):
            continue
        name = data.get("name") or DEFAULT_CATEGORIES.get(doc.id) or doc.id
        defaults = {"name": name, "description": name, "is_active": True}
        missing = {key: value for key, value in defaults.items() if key not in data}
        if missing:
            doc.reference.update(missing)
        categories[doc.id] = {"id": doc.id, **defaults, **data}

    # Tạo các danh mục mặc định chưa có trong Firestore.
    for category_id, name in DEFAULT_CATEGORIES.items():
        if category_id in categories:
            continue
        ref = collection.document(category_id)
        if ref.get().exists:
            continue
        data = {"name": name, "description": name, "is_active": True}
        try:
            ref.create(data)
        except AlreadyExists:
            # Danh mục vừa được tạo ở yêu cầu khác.
            return get_categories(db)
        categories[category_id] = {"id": category_id, **data}
    return list(categories.values())


# Chuyển tên danh mục thành mã không dấu.
def category_slug(name):
    text = unicodedata.normalize("NFKD", name.replace("đ", "d").replace("Đ", "D"))
    text = "".join(char for char in text if not unicodedata.combining(char))
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


# Kiểm tra tên danh mục và phát hiện tên trùng.
def validate_category_name(db, name, current_id=None):
    if not isinstance(name, str) or not name.strip() or len(name.strip()) > 60:
        raise ValueError("Tên danh mục phải có từ 1 đến 60 ký tự.")
    # Chuẩn hóa tên và tạo mã để kiểm tra trùng.
    name = name.strip()
    category_id = category_slug(name)
    if not category_id:
        raise ValueError("Tên danh mục cần chứa chữ hoặc số.")
    # So sánh với các danh mục khác, bỏ qua danh mục đang sửa.
    if any(category_slug(item["name"]) == category_id and item["id"] != current_id
           for item in get_categories(db)):
        raise ValueError("Danh mục đã tồn tại.")
    return name, category_id


# Tạo danh mục mới với trạng thái mặc định.
def create_category(db, name):
    name, category_id = validate_category_name(db, name)
    if category_id in DEFAULT_CATEGORIES:
        raise ValueError("Mã danh mục đã được sử dụng.")
    try:
        db.collection("categories").document(category_id).create({"name": name, "description": name, "is_active": True})
    except AlreadyExists as exc:
        raise ValueError("Danh mục đã tồn tại.") from exc
    return {"id": category_id, "name": name, "description": name, "is_active": True}


# Đổi tên danh mục và giữ các trường khác.
def rename_category(db, category_id, name):
    if not any(item["id"] == category_id for item in get_categories(db)):
        raise ValueError("Không tìm thấy danh mục.")
    name, _ = validate_category_name(db, name, current_id=category_id)
    db.collection("categories").document(category_id).set({"name": name}, merge=True)
    return next(item for item in get_categories(db) if item["id"] == category_id)


# Cập nhật trạng thái bật hoặc tắt danh mục.
def set_category_active(db, category_id, is_active):
    if not isinstance(is_active, bool):
        raise ValueError("is_active phải là boolean.")
    if not any(item["id"] == category_id for item in get_categories(db)):
        raise ValueError("Không tìm thấy danh mục.")
    db.collection("categories").document(category_id).set({"is_active": is_active}, merge=True)
    return next(item for item in get_categories(db) if item["id"] == category_id)


# Xóa danh mục nếu không còn sản phẩm sử dụng.
def delete_category(db, category_id):
    if not any(item["id"] == category_id for item in get_categories(db)):
        raise ValueError("Không tìm thấy danh mục.")
    # Kiểm tra sản phẩm liên quan trước khi xóa danh mục.
    products = db.collection("products").where(
        filter=FieldFilter("category_id", "==", category_id)
    ).limit(1).stream()
    if next(products, None) is not None:
        raise ValueError("Danh mục đang có sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước khi xóa.")
    ref = db.collection("categories").document(category_id)
    if category_id in DEFAULT_CATEGORIES:
        ref.set({"deleted": True})
    else:
        ref.delete()
