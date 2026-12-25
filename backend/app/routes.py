from .category_service import set_category_active
# Tiếp nhận yêu cầu HTTP, gọi hàm xử lý dữ liệu và trả kết quả JSON.
from flask import Blueprint, jsonify, request

from .auth_middleware import admin_required
from .firebase_config import initialize_firebase
from .category_service import create_category, delete_category, get_categories, rename_category

from .product_service import (
    create_product,
    delete_product,
    get_all_products,
    get_products_page,
    get_product_by_id,
    update_product
)


# Khởi tạo Blueprint quản lý sản phẩm
# Luồng xử lý API
# 1. Flask nhận yêu cầu tại route tương ứng.
# 2. Route đọc tham số và gọi hàm xử lý sản phẩm hoặc danh mục.
# 3. Hàm xử lý làm việc với Firestore và trả dữ liệu cho route.
# 4. Route trả JSON cùng mã trạng thái để frontend hiển thị kết quả.
product_bp = Blueprint("products", __name__)

# Trả toàn bộ danh sách hoặc một trang kết quả theo tham số yêu cầu.
@product_bp.route("/api/products", methods=["GET"])
# Trả danh sách sản phẩm theo tham số tìm kiếm và phân trang.
def list_products():
    """
    API lấy danh sách tất cả sản phẩm.
    """

    try:
        # Kết nối Firestore
        db = initialize_firebase()

        # Nếu có số trang, kiểm tra tham số và trả kết quả phân trang.
        if "page" in request.args:
            try:
                page = int(request.args["page"])
                if page < 1:
                    raise ValueError
            except ValueError:
                return jsonify({"success": False, "message": "Số trang không hợp lệ."}), 400
            page_size = 10
            search = request.args.get("search", "")
            labels = {item["id"]: item["name"] for item in get_categories(db)} if search.strip() else None
            products, total, page = get_products_page(db, page, page_size, search, labels)
            return jsonify({
                "success": True, "data": products, "total": total,
                "page": page, "page_size": page_size,
                "total_pages": max(1, (total + page_size - 1) // page_size)
            }), 200

        # Các trang khác vẫn lấy danh sách đầy đủ.
        products = get_all_products(db)

        # Trả kết quả JSON
        return jsonify({
            "success": True,
            "total": len(products),
            "data": products
        }), 200

    except Exception:
        return jsonify({
            "success": False,
            "message": "Không thể lấy danh sách sản phẩm"
        }), 500


@product_bp.route("/api/categories", methods=["GET"])
# Trả danh sách danh mục.
def list_categories():
    try:
        return jsonify({"success": True, "data": get_categories(initialize_firebase())}), 200
    except Exception:
        return jsonify({"success": False, "message": "Không thể tải danh mục."}), 500


@product_bp.route("/api/categories", methods=["POST"])
@admin_required
# Nhận tên và tạo danh mục.
def add_category():
    try:
        data = request.get_json(silent=True) or {}
        if not isinstance(data, dict):
            raise ValueError("Dữ liệu danh mục không hợp lệ.")
        category = create_category(initialize_firebase(), data.get("name"))
        return jsonify({"success": True, "data": category}), 201
    except ValueError as exc:
        return jsonify({"success": False, "message": str(exc)}), 400
    except Exception:
        return jsonify({"success": False, "message": "Không thể thêm danh mục."}), 500


@product_bp.route("/api/categories/<category_id>", methods=["PUT", "DELETE"])
@admin_required
# Xử lý đổi tên, trạng thái hoặc xóa danh mục.
def manage_category(category_id):
    try:
        db = initialize_firebase()
        # Xóa ngay khi nhận DELETE; các yêu cầu PUT cập nhật danh mục.
        if request.method == "DELETE":
            delete_category(db, category_id)
            return jsonify({"success": True}), 200
        data = request.get_json(silent=True) or {}
        if not isinstance(data, dict):
            raise ValueError("Dữ liệu danh mục không hợp lệ.")
        if "is_active" in data:
            category = set_category_active(db, category_id, data["is_active"])
        else:
            category = rename_category(db, category_id, data.get("name"))
        return jsonify({"success": True, "data": category}), 200
    except ValueError as exc:
        return jsonify({"success": False, "message": str(exc)}), 400
    except Exception:
        return jsonify({"success": False, "message": "Không thể cập nhật danh mục."}), 500

@product_bp.route("/api/products/<product_id>", methods=["GET"])
# Trả chi tiết một sản phẩm.
def detail_product(product_id):
    """
    API lấy thông tin chi tiết sản phẩm theo ID.
    """

    try:
        db = initialize_firebase()

        product = get_product_by_id(db, product_id)

        if product is None:
            return jsonify({
                "success": False,
                "message": "Không tìm thấy sản phẩm"
            }), 404

        return jsonify({
            "success": True,
            "data": product
        }), 200

    except Exception:
        return jsonify({
            "success": False,
            "message": "Không thể lấy thông tin sản phẩm"
        }), 500

# Nhận dữ liệu sản phẩm mới và trả kết quả tạo cho frontend.
@product_bp.route("/api/products", methods=["POST"])
@admin_required
# Nhận dữ liệu và tạo sản phẩm.
def add_product():
    """
    API thêm sản phẩm mới.
    """

    try:
        product_data = request.get_json(silent=True)

        if not isinstance(product_data, dict):
            return jsonify({
                "success": False,
                "message": "Dữ liệu gửi lên phải là JSON object"
            }), 400

        db = initialize_firebase()

        product_id = create_product(db, product_data)

        return jsonify({
            "success": True,
            "message": "Thêm sản phẩm thành công",
            "data": {
                "id": product_id,
                "name": product_data["name"]
            }
        }), 201

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc)
        }), 400

    except Exception:
        return jsonify({
            "success": False,
            "message": "Không thể thêm sản phẩm"
        }), 500

@product_bp.route("/api/products/<product_id>", methods=["PUT"])
@admin_required
# Cập nhật sản phẩm theo ID.
def edit_product(product_id):
    """
    API cập nhật thông tin sản phẩm.
    """
    try:
        product_data = request.get_json(silent=True)

        if not isinstance(product_data, dict):
            return jsonify({
                "success": False,
                "message": "Dữ liệu gửi lên phải là JSON object"
            }), 400

        db = initialize_firebase()

        updated = update_product(db, product_id, product_data)

        if not updated:
            return jsonify({
                "success": False,
                "message": "Không tìm thấy sản phẩm"
            }), 404

        return jsonify({
            "success": True,
            "message": "Cập nhật sản phẩm thành công",
            "data": {
                "id": product_id
            }
        }), 200

    except ValueError as exc:
        return jsonify({
            "success": False,
            "message": str(exc)
        }), 400

    except Exception:
        return jsonify({
            "success": False,
            "message": "Không thể cập nhật sản phẩm"
        }), 500

@product_bp.route("/api/products/<product_id>", methods=["DELETE"])
@admin_required
# Xóa sản phẩm theo ID.
def remove_product(product_id):
    """
    API xóa sản phẩm.
    """
    try:
        db = initialize_firebase()

        deleted = delete_product(db, product_id)

        if not deleted:
            return jsonify({
                "success": False,
                "message": "Không tìm thấy sản phẩm"
            }), 404

        return jsonify({
            "success": True,
            "message": "Xóa sản phẩm thành công",
            "data": {
                "id": product_id
            }
        }), 200

    except Exception:
        return jsonify({
            "success": False,
            "message": "Không thể xóa sản phẩm"
        }), 500
