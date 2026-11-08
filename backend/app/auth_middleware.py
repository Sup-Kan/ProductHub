
from functools import wraps
from importlib import import_module

from flask import request, jsonify

from .firebase_config import initialize_firebase

def admin_required(func):
    """
    Xác thực Firebase ID Token và kiểm tra quyền Admin.
    """
    @wraps(func)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({
                "success": False,
                "message": "Thiếu Firebase ID Token"
            }), 401

        id_token = auth_header.split(" ", 1)[1].strip()

        if not id_token:
            return jsonify({
                "success": False,
                "message": "Firebase ID Token không hợp lệ"
            }), 401

        initialize_firebase()
        auth = import_module("firebase_admin.auth")

        try:
            decoded_token = auth.verify_id_token(id_token)
        except Exception as e:
            print(
                f"[Firebase Auth Error] "
                f"{type(e).__name__}: {e}"
            )
            return jsonify({
                "success": False,
                "message": "Firebase ID Token không hợp lệ hoặc đã hết hạn"
            }), 401

        if decoded_token.get("admin") is not True:
            return jsonify({
                "success": False,
                "message": "Bạn không có quyền Admin"
            }), 403

        return func(*args, **kwargs)

    return wrapper