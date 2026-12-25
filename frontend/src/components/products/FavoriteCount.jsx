// Hiển thị số người yêu thích sản phẩm.
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLibrary } from '../../contexts/libraryStore';

function FavoriteCount({ productId }) {
  const { user } = useAuth();
  const { favorites } = useLibrary();
  const [, refresh] = useState(0);
  useEffect(() => {
    const update = () => refresh((value) => value + 1);
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, []);

  let count = user && favorites.includes(productId) ? 1 : 0;
  try {
    const currentKey = user ? `producthub-library:${user.uid}` : '';
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith('producthub-library:') || key === currentKey) continue;
      try {
        const library = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(library?.favorites) && library.favorites.includes(productId)) count += 1;
      } catch { /* Ignore unreadable local entries. */ }
    }
  } catch { /* Local storage may be unavailable. */ }

  return <span className="favorite-count" title="Số tài khoản yêu thích được lưu trên trình duyệt này">
    {count} người yêu thích sản phẩm này
  </span>;
}

export default FavoriteCount;
