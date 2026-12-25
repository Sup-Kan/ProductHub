// Hiển thị sản phẩm yêu thích hoặc lịch sử xem theo chế độ được chọn.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductList from '../components/products/ProductList';
import { useLibrary } from '../contexts/libraryStore';
import { getAllProducts, isPublicProduct } from '../services/productService';

const titles = { favorites: 'Sản phẩm yêu thích', history: 'Lịch sử xem' };

function Library({ mode }) {
  const library = useLibrary();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    getAllProducts().then((result) => {
      if (cancelled) return;
      if (result.success) setProducts((result.data || []).filter(isPublicProduct));
      else setError('Không thể tải sản phẩm.');
    }).catch(() => { if (!cancelled) setError('Không thể kết nối đến máy chủ.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);
  const selected = library[mode].map((id) => products.find((product) => product.id === id)).filter(Boolean);
  return (
    <div className="library-page">
      <Link to="/account">← Tài khoản</Link>
      <h1>{titles[mode]}</h1>
      <nav className="library-nav" aria-label="Thư viện cá nhân">
        {Object.entries(titles).map(([key, title]) => <Link key={key} to={`/library/${key}`}
          aria-current={key === mode ? 'page' : undefined}>{title}</Link>)}
      </nav>
      {mode === 'history' && library.history.length > 0 && <button type="button" onClick={library.clearHistory}>Xóa lịch sử</button>}
      {loading && <p>Đang tải sản phẩm...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && (selected.length ? <ProductList products={selected} />
        : <p>Chưa có sản phẩm. <Link to="/shop">Khám phá danh mục</Link></p>)}
    </div>
  );
}

export default Library;
