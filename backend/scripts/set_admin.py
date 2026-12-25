# Chạy từ terminal để cấp hoặc thu hồi quyền Admin cho tài khoản.
"""Cấp (hoặc thu hồi) quyền Admin cho một tài khoản Firebase Authentication theo email.

    python scripts/set_admin.py admin@example.com             # cấp quyền
    python scripts/set_admin.py admin@example.com --revoke    # thu hồi quyền
    python scripts/set_admin.py admin@example.com --create    # tạo tài khoản (hỏi mật khẩu) rồi cấp quyền

Tài khoản phải thuộc Firebase Project trong file Service Account của bạn.
Sau khi cấp quyền, người dùng cần ĐĂNG XUẤT rồi ĐĂNG NHẬP lại để quyền có hiệu lực.
"""

import argparse
import getpass
import os
import sys

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)


# Cấp hoặc thu hồi quyền Admin theo tham số.
def main(argv=None):
    parser = argparse.ArgumentParser(description="Cấp/thu hồi quyền Admin theo email.")
    parser.add_argument("email", help="Email của tài khoản Firebase Authentication")
    parser.add_argument("--revoke", action="store_true", help="Thu hồi quyền Admin thay vì cấp")
    parser.add_argument("--create", action="store_true", help="Tạo tài khoản nếu chưa có (nhập mật khẩu khi được hỏi)")
    args = parser.parse_args(argv)

    if args.revoke and args.create:
        print("Không dùng --revoke cùng với --create.")
        return 1

    try:
        from app.firebase_config import initialize_firebase

        initialize_firebase()
        import firebase_admin  # pyright: ignore[reportMissingImports]
        from firebase_admin import auth  # pyright: ignore[reportMissingImports]
    except (ValueError, FileNotFoundError, ImportError) as exc:
        print(f"Không thể kết nối Firebase: {exc}")
        return 1

    project_id = firebase_admin.get_app().project_id
    email = args.email.strip()

    try:
        user = auth.get_user_by_email(email)
    except auth.UserNotFoundError:
        if not args.create:
            print(
                f"Không tìm thấy tài khoản {email} trong project {project_id}.\n"
                "Hãy tạo tài khoản trong Firebase Console > Authentication > Users > Add user, "
                "hoặc chạy lại với --create."
            )
            return 1
        password = getpass.getpass("Mật khẩu cho tài khoản mới (tối thiểu 6 ký tự): ")
        if password != getpass.getpass("Nhập lại mật khẩu: "):
            print("Mật khẩu nhập lại không khớp.")
            return 1
        try:
            user = auth.create_user(email=email, password=password)
        except ValueError as exc:
            print(f"Không tạo được tài khoản: {exc}")
            return 1
        print(f"Đã tạo tài khoản {email}")

    claims = dict(user.custom_claims or {})
    if args.revoke:
        claims.pop("admin", None)
    else:
        claims["admin"] = True
    auth.set_custom_user_claims(user.uid, claims or None)

    print(f"Project: {project_id}")
    print(f"Email: {user.email} | UID: {user.uid}")
    print("Đã thu hồi quyền Admin." if args.revoke else "Đã cấp quyền Admin (custom claim admin=true).")
    print("Người dùng cần đăng xuất rồi đăng nhập lại để quyền có hiệu lực.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
