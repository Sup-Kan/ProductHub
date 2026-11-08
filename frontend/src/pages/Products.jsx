import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { getAllProducts, isPublicProduct } from '../services/productService';
const categoryLabels = { phone: 'Điện thoại', laptop: 'Laptop', accessories: 'Phụ kiện' };
const normalizeText = (value) => (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  // URL là nguồn dữ liệu duy nhất cho bộ lọc: chia sẻ link, nút Back đều hoạt động
  const searchTerm = params.get('search') || '';
  const selectedCategory = params.get('category') || '';
  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: key === 'search' });
  };
  const setSearchTerm = (value) => updateParam('search', value);
  const setSelectedCategory = (value) => updateParam('category', value);
  useEffect(() => { const fetchProducts = async () => { try { setLoading(true); setError(''); const result = await getAllProducts(); if (result.success) setProducts((result.data || []).filter(isPublicProduct)); else setError('Không thể tải danh sách sản phẩm.'); } catch (err) { console.error('Lỗi khi tải sản phẩm:', err); setError('Không thể kết nối đến máy chủ.'); } finally { setLoading(false); } }; fetchProducts(); }, []);
  const categories = [...new Set(products.map((p) => p.category_id).filter(Boolean))];
  const filteredProducts = useMemo(() => products.filter((p) => normalizeText(p.name).includes(normalizeText(searchTerm.trim())) && (!selectedCategory || p.category_id === selectedCategory)), [products, searchTerm, selectedCategory]);
  const clearFilters = () => { setSearchTerm(''); setSelectedCategory(''); setParams({}); };
  return <div className="catalog-page"><div className="catalog-hero"><div className="section-kicker">THE PRODUCT COLLECTION</div><h1>Cửa hàng <em>ProductHub.</em></h1><p>Khám phá, so sánh và chọn những thiết bị công nghệ phù hợp với nhu cầu của bạn.</p><div className="catalog-breadcrumb">TRANG CHỦ <span>/</span> CỬA HÀNG</div></div>
    <div className="catalog-content"><aside className="catalog-sidebar"><div className="filter-title">Bộ lọc <span>⌘</span></div><label className="filter-label" htmlFor="catalog-search">Tìm kiếm</label><input id="catalog-search" className="catalog-input" placeholder="Tên sản phẩm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/><div className="filter-label category-filter-label">Danh mục</div><div className="category-options"><button className={!selectedCategory ? 'active' : ''} onClick={() => setSelectedCategory('')}>Tất cả sản phẩm <span>{products.length}</span></button>{categories.map((category) => <button key={category} className={selectedCategory === category ? 'active' : ''} onClick={() => setSelectedCategory(category)}>{categoryLabels[category] || category}<span>{products.filter((p) => p.category_id === category).length}</span></button>)}</div>{(searchTerm || selectedCategory) && <button className="clear-filter" onClick={clearFilters}>Xóa bộ lọc ↗</button>}</aside>
      <section className="catalog-results"><div className="catalog-results-head"><div><div className="section-kicker">A THOUGHTFUL SELECTION</div><h2>{selectedCategory ? categoryLabels[selectedCategory] || selectedCategory : 'Tất cả sản phẩm'}</h2></div><span>{filteredProducts.length} SẢN PHẨM</span></div>
        {loading && <div className="loading-note">Đang tải bộ sưu tập...</div>}{error && <div className="alert alert-danger">{error}</div>}{!loading && !error && (filteredProducts.length ? <ProductList products={filteredProducts}/> : <div className="empty-note">Không tìm thấy sản phẩm phù hợp. Hãy thử thay đổi từ khóa hoặc danh mục.</div>)}
      </section></div></div>;
}
export default Products;
