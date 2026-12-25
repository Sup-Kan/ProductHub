# Xử lý dữ liệu sản phẩm trong Firestore, gồm tìm kiếm, phân trang và cập nhật.

from datetime import datetime, timezone
import json
from pathlib import Path
import unicodedata

from google.cloud import firestore

# Kiểm tra và lưu sản phẩm mới vào Firestore.
def create_product(db, product_data):
    """
    Thêm sản phẩm mới vào collection products.

    Args:
        db: Firestore client.
        product_data: Dictionary chứa thông tin sản phẩm.

    Returns:
        ID của document vừa tạo.
    """

    # Kiểm tra các trường bắt buộc
    # Xác định các trường bắt buộc của sản phẩm mới.
    required_fields = [
        "name",
        "price",
        "category_id",
        "stock"
    ]

    for field in required_fields:
        if field not in product_data:
            raise ValueError(f"Thiếu trường bắt buộc: {field}")

    # Kiểm tra dữ liệu
    if not isinstance(product_data["name"], str) or not product_data["name"].strip():
        raise ValueError("Tên sản phẩm không được để trống")

    if isinstance(product_data["price"], bool) or not isinstance(product_data["price"], (int, float)) or product_data["price"] < 0:
        raise ValueError("Giá sản phẩm phải là số không âm")

    if isinstance(product_data["stock"], bool) or not isinstance(product_data["stock"], int) or product_data["stock"] < 0:
        raise ValueError("Số lượng tồn kho phải là số nguyên không âm")

    if "specifications" in product_data and not isinstance(product_data["specifications"], str):
        raise ValueError("Thông số kỹ thuật phải là chuỗi")
    if "introduction" in product_data and not isinstance(product_data["introduction"], str):
        raise ValueError("Giới thiệu sản phẩm phải là chuỗi")
    if "brand" in product_data and not isinstance(product_data["brand"], str):
        raise ValueError("Tên hãng phải là chuỗi")
    for field in ("reference_url", "reference_note"):
        if field in product_data and not isinstance(product_data[field], str):
            raise ValueError(f"Trường {field} phải là chuỗi")

    # Chuẩn hóa dữ liệu
    product_data = product_data.copy()
    product_data["name"] = product_data["name"].strip()

    # Tạo Timestamp phía máy chủ
    product_data["created_at"] = firestore.SERVER_TIMESTAMP
    product_data["updated_at"] = firestore.SERVER_TIMESTAMP

    # Thêm document với ID tự động
    doc_ref = db.collection("products").document()

    doc_ref.set(product_data)

    return doc_ref.id

# Bổ sung thông tin mẫu cho sản phẩm còn thiếu dữ liệu.
def add_sample_metadata(products):
    """Bổ sung hãng và liên kết mẫu cho sản phẩm chưa lưu các trường này."""
    missing = [product for product in products if not product.get("reference_url") or "brand" not in product]
    if not missing:
        return products
    products_file = Path(__file__).resolve().parents[2] / "database" / "products.json"
    try:
        with products_file.open(encoding="utf-8-sig") as handle:
            samples = {item["id"]: item for item in json.load(handle)}
        for product in missing:
            sample = samples.get(product.get("id"), {})
            if not product.get("reference_url") and sample.get("reference_url"):
                product["reference_url"] = sample["reference_url"]
                if sample.get("reference_note"):
                    product["reference_note"] = sample["reference_note"]
            if "brand" not in product and "brand" in sample:
                product["brand"] = sample["brand"]
    except (OSError, ValueError, TypeError, KeyError):
        pass
    return products


# Lấy toàn bộ sản phẩm từ Firestore.
def get_all_products(db):
    """
    Lấy danh sách tất cả sản phẩm từ collection products.

    Args:
        db: Firestore client.

    Returns:
        Danh sách dictionary chứa ID và dữ liệu sản phẩm.
    """

    products = []

    docs = db.collection("products").stream()

    for doc in docs:
        product = doc.to_dict()
        product["id"] = doc.id
        products.append(product)

    return add_sample_metadata(products)


# Chuẩn hóa chuỗi để tìm kiếm không dấu.
def normalize_product_search(value):
    # NFD: Next-Fit-Decreasing 
    text = unicodedata.normalize("NFD", str(value or "").replace("đ", "d").replace("Đ", "D"))
    return "".join(char for char in text if not unicodedata.combining(char)).lower()


# Tính phạm vi trang và lọc kết quả theo từ khóa tìm kiếm.
# Lọc sản phẩm và lấy dữ liệu của một trang.
def get_products_page(db, page, page_size, search="", category_labels=None):
    """Trả về một trang sản phẩm và tổng số kết quả."""
    query = db.collection("products").order_by("__name__")
    term = normalize_product_search(search.strip())
    if term:
        labels = category_labels if category_labels is not None else {
            "phone": "Điện thoại", "laptop": "Laptop", "accessories": "Phụ kiện"
        }
        matches = []
        for doc in query.stream():
            product = doc.to_dict()
            category = product.get("category_id")
            if any(term in normalize_product_search(value)
                   for value in (product.get("name"), category, labels.get(category))):
                product["id"] = doc.id
                matches.append(product)
        total = len(matches)
        page = min(page, max(1, (total + page_size - 1) // page_size))
        start = (page - 1) * page_size
        return add_sample_metadata(matches[start:start + page_size]), total, page

    total = query.count().get()[0][0].value
    page = min(page, max(1, (total + page_size - 1) // page_size))
    docs = query.offset((page - 1) * page_size).limit(page_size).stream()
    products = []
    for doc in docs:
        product = doc.to_dict()
        product["id"] = doc.id
        products.append(product)
    return add_sample_metadata(products), total, page

# Lấy chi tiết sản phẩm theo ID.
def get_product_by_id(db, product_id):
    """
    Lấy thông tin chi tiết một sản phẩm theo Document ID.

    Args:
        db: Firestore client.
        product_id: ID của document sản phẩm.

    Returns:
        Dictionary chứa thông tin sản phẩm nếu tìm thấy.
        None nếu không tìm thấy.
    """

    doc_ref = db.collection("products").document(product_id)
    doc = doc_ref.get()

    if not doc.exists:
        return None

    product = doc.to_dict()
    product["id"] = doc.id

    return add_sample_metadata([product])[0]

# Kiểm tra các trường cập nhật trước khi ghi vào Firestore.
# Kiểm tra và cập nhật các trường sản phẩm.
# Luồng cập nhật sản phẩm
# 1. Kiểm tra các trường và giá trị được gửi lên.
# 2. Chuẩn hóa dữ liệu và đặt thời gian cập nhật.
# 3. Tìm tài liệu theo ID rồi ghi thay đổi nếu sản phẩm tồn tại.
def update_product(db, product_id, update_data):
    """
    Cập nhật thông tin sản phẩm theo Document ID.

    Args:
        db: Firestore client.
        product_id: ID của document sản phẩm.
        update_data: Dictionary chứa các trường cần cập nhật.

    Returns:
        True nếu cập nhật thành công.
        False nếu sản phẩm không tồn tại.
    """

    if not update_data:
        raise ValueError("Dữ liệu cập nhật không được để trống")

    allowed_fields = {
        "name",
        "price",
        "category_id",
        "description",
        "brand",
        "introduction",
        "specifications",
        "reference_url",
        "reference_note",
        "image_url",
        "stock",
        "is_active"
    }

    for field in update_data:
        if field not in allowed_fields:
            raise ValueError(f"Trường không được phép cập nhật: {field}")

    # Kiểm tra kiểu và giá trị của các trường được gửi lên.
    if "name" in update_data:
        if not isinstance(update_data["name"], str):
            raise ValueError("Tên sản phẩm phải là chuỗi")
        if not update_data["name"].strip():
            raise ValueError("Tên sản phẩm không được để trống")

    if "specifications" in update_data and not isinstance(update_data["specifications"], str):
        raise ValueError("Thông số kỹ thuật phải là chuỗi")
    if "introduction" in update_data and not isinstance(update_data["introduction"], str):
        raise ValueError("Giới thiệu sản phẩm phải là chuỗi")
    if "brand" in update_data and not isinstance(update_data["brand"], str):
        raise ValueError("Tên hãng phải là chuỗi")
    for field in ("reference_url", "reference_note"):
        if field in update_data and not isinstance(update_data[field], str):
            raise ValueError(f"Trường {field} phải là chuỗi")

    if "price" in update_data:
        price = update_data["price"]
        if isinstance(price, bool) or not isinstance(price, (int, float)):
            raise ValueError("Giá sản phẩm phải là số")
        if price < 0:
            raise ValueError("Giá sản phẩm không được âm")

    if "stock" in update_data:
        stock = update_data["stock"]
        if isinstance(stock, bool) or not isinstance(stock, int):
            raise ValueError("Số lượng tồn kho phải là số nguyên")
        if stock < 0:
            raise ValueError("Số lượng tồn kho không được âm")

    if "is_active" in update_data:
        if not isinstance(update_data["is_active"], bool):
            raise ValueError("Trạng thái sản phẩm phải là boolean")

    # Chuẩn bị dữ liệu và thời gian cập nhật trước khi lưu.
    update_data = update_data.copy()

    if "name" in update_data:
        update_data["name"] = update_data["name"].strip()

    update_data["updated_at"] = firestore.SERVER_TIMESTAMP

    doc_ref = db.collection("products").document(product_id)

    if not doc_ref.get().exists:
        return False

    doc_ref.update(update_data)

    return True

# Xóa sản phẩm theo ID.
def delete_product(db, product_id):
    """
    Xóa sản phẩm theo Document ID.

    Args:
        db: Firestore client.
        product_id: ID của document sản phẩm.

    Returns:
        True nếu xóa thành công.
        False nếu sản phẩm không tồn tại.
    """

    doc_ref = db.collection("products").document(product_id)

    if not doc_ref.get().exists:
        return False

    doc_ref.delete()

    return True
