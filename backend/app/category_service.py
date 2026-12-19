import re
import unicodedata

from google.api_core.exceptions import AlreadyExists
from google.cloud.firestore_v1.base_query import FieldFilter

DEFAULT_CATEGORIES = {
    "phone": "Điện thoại",
    "laptop": "Laptop",
    "accessories": "Phụ kiện",
}


def get_categories(db):
    categories = DEFAULT_CATEGORIES.copy()
    for doc in db.collection("categories").stream():
        data = doc.to_dict() or {}
        if data.get("deleted"):
            categories.pop(doc.id, None)
            continue
        name = data.get("name")
        if isinstance(name, str) and name.strip():
            categories[doc.id] = name
    return [{"id": key, "name": name} for key, name in categories.items()]


def category_slug(name):
    text = unicodedata.normalize("NFKD", name.replace("đ", "d").replace("Đ", "D"))
    text = "".join(char for char in text if not unicodedata.combining(char))
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def validate_category_name(db, name, current_id=None):
    if not isinstance(name, str) or not name.strip() or len(name.strip()) > 60:
        raise ValueError("Tên danh mục phải có từ 1 đến 60 ký tự.")
    name = name.strip()
    category_id = category_slug(name)
    if not category_id:
        raise ValueError("Tên danh mục cần chứa chữ hoặc số.")
    if any(category_slug(item["name"]) == category_id and item["id"] != current_id
           for item in get_categories(db)):
        raise ValueError("Danh mục đã tồn tại.")
    return name, category_id


def create_category(db, name):
    name, category_id = validate_category_name(db, name)
    if category_id in DEFAULT_CATEGORIES:
        raise ValueError("Mã danh mục đã được sử dụng.")
    try:
        db.collection("categories").document(category_id).create({"name": name})
    except AlreadyExists as exc:
        raise ValueError("Danh mục đã tồn tại.") from exc
    return {"id": category_id, "name": name}


def rename_category(db, category_id, name):
    if not any(item["id"] == category_id for item in get_categories(db)):
        raise ValueError("Không tìm thấy danh mục.")
    name, _ = validate_category_name(db, name, current_id=category_id)
    db.collection("categories").document(category_id).set({"name": name})
    return {"id": category_id, "name": name}


def delete_category(db, category_id):
    if not any(item["id"] == category_id for item in get_categories(db)):
        raise ValueError("Không tìm thấy danh mục.")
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
