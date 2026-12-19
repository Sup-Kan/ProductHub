import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { getAllProducts, isPublicProduct } from '../services/productService';
import { useCategories } from '../contexts/CategoryContext';

const PAGE_SIZE = 12;
const normalizeText = (value) => (value || '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

function Products() {
  const { categoryName } = useCategories();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const resultsRef = useRef(null);
  const searchTerm = params.get('search') || '';
  const selectedCategory = params.get('category') || '';
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setParams(next, { replace: key === 'search' });
  };

  useEffect(() => {
    let cancelled = false;
    getAllProducts()
      .then((result) => {
        if (cancelled) return;
        if (result.success) setProducts((result.data || []).filter(isPublicProduct));
        else setError('Không thể tải danh sách sản phẩm.');
      })
      .catch(() => {
        if (!cancelled) setError('Không thể kết nối đến máy chủ.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const categories = [...new Set(products.map((product) => product.category_id).filter(Boolean))];
  const filteredProducts = useMemo(() => {
    const query = normalizeText(searchTerm.trim());
    return products.filter((product) => {
      const matchesSearch = [product.name, categoryName(product.category_id), product.category_id]
        .some((value) => normalizeText(value).includes(query));
      return matchesSearch && (!selectedCategory || product.category_id === selectedCategory);
    });
  }, [products, searchTerm, selectedCategory, categoryName]);
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visibleProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;
    const next = new URLSearchParams(params);
    if (nextPage === 1) next.delete('page'); else next.set('page', String(nextPage));
    setParams(next);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const pageNumbers = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages).sort((a, b) => a - b);

  return (
    <div className="catalog-page">
      <div className="catalog-hero">
        {/* <div className="section-kicker">THE PRODUCT COLLECTION</div> */}
        <h1>Danh mục <em>ProductHub.</em></h1>
        <p>Tra cứu giới thiệu và thông số kỹ thuật của các thiết bị công nghệ.</p>
      </div>
      <div className="catalog-content">
        <aside className="catalog-sidebar">
          <div className="filter-title">Bộ lọc <span>⌘</span></div>
          <label className="filter-label" htmlFor="catalog-search">Tìm kiếm</label>
          <input id="catalog-search" className="catalog-input" placeholder="Tên sản phẩm..."
            value={searchTerm} onChange={(event) => updateFilter('search', event.target.value)} />
          <div className="filter-label category-filter-label">Danh mục</div>
          <div className="category-options">
            <button className={!selectedCategory ? 'active' : ''} onClick={() => updateFilter('category', '')}>
              Tất cả sản phẩm <span>{products.length}</span>
            </button>
            {categories.map((category) => (
              <button key={category} className={selectedCategory === category ? 'active' : ''}
                onClick={() => updateFilter('category', category)}>
                {categoryName(category)} <span>{products.filter((product) => product.category_id === category).length}</span>
              </button>
            ))}
          </div>
          {(searchTerm || selectedCategory) && <button className="clear-filter" onClick={() => setParams({})}>Xóa bộ lọc ↗</button>}
        </aside>
        <section className="catalog-results" ref={resultsRef}>
          <div className="catalog-results-head">
            <div><h2>{selectedCategory ? categoryName(selectedCategory) : 'Tất cả sản phẩm'}</h2></div>
            <span>{filteredProducts.length} SẢN PHẨM</span>
          </div>
          {loading && <div className="loading-note">Đang tải bộ sưu tập...</div>}
          {error && <div className="alert alert-danger">{error}</div>}
          {!loading && !error && (visibleProducts.length
            ? <ProductList products={visibleProducts} />
            : <div className="empty-note">Không tìm thấy sản phẩm phù hợp. Hãy thử thay đổi từ khóa hoặc danh mục.</div>)}
          {!loading && !error && totalPages > 1 && (
            <nav className="catalog-pagination" aria-label="Phân trang sản phẩm">
              <button type="button" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>← Trước</button>
              {pageNumbers.map((number, index) => (
                <span className="catalog-page-number" key={number}>
                  {index > 0 && number - pageNumbers[index - 1] > 1 && <span aria-hidden="true">…</span>}
                  <button type="button" aria-label={`Trang ${number}`}
                    aria-current={number === currentPage ? 'page' : undefined}
                    onClick={() => goToPage(number)}>{number}</button>
                </span>
              ))}
              <button type="button" disabled={currentPage === totalPages} onClick={() => goToPage(currentPage + 1)}>Sau →</button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

export default Products;
