# Chạy từ terminal để xem quyền Admin của tài khoản hoặc liệt kê các Admin.
"""Kiểm tra quyền Admin của một tài khoản, hoặc liệt kê tất cả Admin.

    python scripts/check_admin.py admin@example.com
    python scripts/check_admin.py --list
"""

import argparse
import os
import sys

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


# Kiểm tra hoặc liệt kê tài khoản Admin theo tham số.
def main(argv=None):
    parser = argparse.ArgumentParser(description="Kiểm tra quyền Admin.")
    parser.add_argument("email", nargs="?", help="Email cần kiểm tra")
    parser.add_argument("--list", action="store_true", help="Liệt kê tất cả tài khoản Admin")
    args = parser.parse_args(argv)

    if not args.email and not args.list:
        parser.error("Cần nhập email hoặc dùng --list")

    try:
        from app.firebase_config import initialize_firebase

        initialize_firebase()
        import firebase_admin  # pyright: ignore[reportMissingImports]
        from firebase_admin import auth  # pyright: ignore[reportMissingImports]
    except (ValueError, FileNotFoundError, ImportError) as exc:
        print(f"Không thể kết nối Firebase: {exc}")
        return 1

    print(f"Project: {firebase_admin.get_app().project_id}")

    if args.list:
        admins = [u for u in auth.list_users().iterate_all() if (u.custom_claims or {}).get("admin") is True]
        if not admins:
            print("Chưa có tài khoản Admin nào.")
        for user in admins:
            print(f"- {user.email} (UID: {user.uid})")
        return 0

    try:
        user = auth.get_user_by_email(args.email.strip())
    except auth.UserNotFoundError:
        print(f"Không tìm thấy tài khoản {args.email}.")
        return 1

    print(f"Email: {user.email} | UID: {user.uid}")
    print(f"Custom Claims: {user.custom_claims}")
    if (user.custom_claims or {}).get("admin") is True:
        print("Tài khoản CÓ quyền Admin.")
        return 0
    print("Tài khoản CHƯA có quyền Admin.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
