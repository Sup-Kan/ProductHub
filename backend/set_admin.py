from importlib import import_module

from app.firebase_config import initialize_firebase


ADMIN_UID = "XicFQcuXxghLYWYrZDq7mmQdIEf2"


def set_admin():
    # Khởi tạo Firebase Admin SDK
    initialize_firebase()

    # Gán quyền Admin
    auth = import_module("firebase_admin.auth")
    auth.set_custom_user_claims(
        ADMIN_UID,
        {"admin": True}
    )

    print("Gán quyền Admin thành công!")
    print(f"UID: {ADMIN_UID}")
    print("Custom Claims: {'admin': True}")


if __name__ == "__main__":
    set_admin()