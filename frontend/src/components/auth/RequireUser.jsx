// Yêu cầu đăng nhập trước khi hiển thị nội dung con.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function RequireUser({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="detail-state">Đang tải...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default RequireUser;
