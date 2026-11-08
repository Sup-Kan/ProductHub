
from datetime import datetime, timezone

from google.cloud import firestore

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

    return products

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

    return product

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
        "image_url",
        "stock",
        "is_active"
    }

    for field in update_data:
        if field not in allowed_fields:
            raise ValueError(f"Trường không được phép cập nhật: {field}")

    if "name" in update_data:
        if not isinstance(update_data["name"], str):
            raise ValueError("Tên sản phẩm phải là chuỗi")
        if not update_data["name"].strip():
            raise ValueError("Tên sản phẩm không được để trống")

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

    update_data = update_data.copy()

    if "name" in update_data:
        update_data["name"] = update_data["name"].strip()

    update_data["updated_at"] = firestore.SERVER_TIMESTAMP

    doc_ref = db.collection("products").document(product_id)

    if not doc_ref.get().exists:
        return False

    doc_ref.update(update_data)

    return True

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