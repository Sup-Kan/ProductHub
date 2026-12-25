// Các nút lưu và bỏ lưu sản phẩm trong thư viện cá nhân.
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/libraryStore';

function LibraryActions({ product }) {
  const { user } = useAuth();
  const location = useLocation();
  const { favorites, toggleFavorite } = useLibrary();
  if (!user) return <Link className="library-login-link" to="/login" state={{ from: location.pathname }}>Đăng nhập để lưu yêu thích</Link>;
  const favorite = favorites.includes(product.id);
  return (
    <div className="library-actions">
      <button type="button" aria-pressed={favorite} onClick={() => toggleFavorite(product.id)}>
        {favorite ? '♥ Đã yêu thích' : '♡ Yêu thích'}
      </button>
    </div>
  );
}

export default LibraryActions;
