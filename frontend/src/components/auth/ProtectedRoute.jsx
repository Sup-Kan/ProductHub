// Điều hướng người dùng chưa đăng nhập hoặc thiếu quyền khỏi trang quản trị.
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function ProtectedRoute({ children }) {
    const { user, isAdmin, loading } = useAuth();

    if (loading) {
        return (
        <div className="container text-center mt-5">
            <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Đang tải...</span>
            </div>
        </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return (
        <div className="container mt-5">
            <div className="alert alert-danger">
            Bạn không có quyền truy cập trang quản trị.
            </div>
        </div>
        );
    }

    return children;
}

export default ProtectedRoute;