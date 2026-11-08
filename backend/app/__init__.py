from flask import Flask
from flask_cors import CORS

from .routes import product_bp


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
    def home():
        return {
            "success": True,
            "message": "ProductHub API is running!"
        }, 200

    return app