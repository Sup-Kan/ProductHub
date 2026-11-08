from flask import Blueprint, jsonify, request

from .auth_middleware import admin_required
from .firebase_config import initialize_firebase

from .product_service import (
    create_product,
    delete_product,
    get_all_products,
    get_product_by_id,
    update_product
)


# Khởi tạo Blueprint quản lý sản phẩm
product_bp = Blueprint("products", __name__)

@product_bp.route("/api/products", methods=["GET"])
def list_products():
    """
    API lấy danh sách tất cả sản phẩm.
    """

    try:
        # Kết nối Firestore
        db = initialize_firebase()

        # Lấy danh sách sản phẩm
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

@product_bp.route("/api/products/<product_id>", methods=["GET"])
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

@product_bp.route("/api/products", methods=["POST"])
@admin_required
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