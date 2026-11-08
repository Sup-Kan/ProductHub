from importlib import import_module

from app.firebase_config import initialize_firebase


ADMIN_UID = "XicFQcuXxghLYWYrZDq7mmQdIEf2"


def check_admin():
    initialize_firebase()

    auth = import_module("firebase_admin.auth")

    user = auth.get_user(ADMIN_UID)

    print("UID:", user.uid)
    print("Email:", user.email)
    print("Custom Claims:", user.custom_claims)

    if user.custom_claims and user.custom_claims.get("admin") is True:
        print("Xác minh quyền Admin thành công!")
    else:
        print("Tài khoản chưa có quyền Admin!")


if __name__ == "__main__":
    check_admin()