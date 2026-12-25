# Tạo ứng dụng Flask và đăng ký các route của API.
from flask import Flask
from flask_cors import CORS

from .routes import product_bp


# Tạo ứng dụng Flask và đăng ký route.
def create_app():
    app = Flask(__name__)

    # Cho phép ReactJS gọi Flask REST API
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": ["http://localhost:5173"]
            }
        },
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    )

    app.register_blueprint(product_bp)

    @app.route("/", methods=["GET"])
    # Trả phản hồi cho đường dẫn gốc của API.
    def home():
        return {
            "success": True,
            "message": "ProductHub API is running!"
        }, 200

    return app