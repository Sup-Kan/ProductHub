// Quản lý danh sách yêu thích và lịch sử xem theo người dùng.
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { LibraryContext } from './libraryStore';

const empty = () => ({ favorites: [], history: [] });

// Đọc thư viện sản phẩm đã lưu.
function readLibrary(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    const ids = (field) => Array.isArray(stored?.[field]) ? stored[field].filter((id) => typeof id === 'string') : [];
    return { favorites: ids('favorites'), history: ids('history') };
  } catch {
    return empty();
  }
}

// Quản lý thư viện cho một tài khoản.
function UserLibrary({ storageKey, children }) {
  const [library, setLibrary] = useState(() => storageKey ? readLibrary(storageKey) : empty());
  useEffect(() => {
    if (!storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(library)); } catch { /* Storage may be unavailable. */ }
  }, [library, storageKey]);

  const toggleFavorite = useCallback((id) => setLibrary((prev) => ({
    ...prev, favorites: prev.favorites.includes(id) ? prev.favorites.filter((item) => item !== id) : [...prev.favorites, id],
  })), []);
  const recordView = useCallback((id) => setLibrary((prev) => ({
    ...prev, history: [id, ...prev.history.filter((item) => item !== id)].slice(0, 50),
  })), []);
  const clearHistory = useCallback(() => setLibrary((prev) => ({ ...prev, history: [] })), []);
  return <LibraryContext.Provider value={{ ...library, toggleFavorite, recordView, clearHistory }}>
    {children}
  </LibraryContext.Provider>;
}

// Cung cấp thư viện theo người dùng.
export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const key = user ? `producthub-library:${user.uid}` : '';
  return <UserLibrary key={key} storageKey={key}>{children}</UserLibrary>;
}

