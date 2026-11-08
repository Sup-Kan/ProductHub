import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

const NAV_ITEMS = [
  { to: '/shop', label: 'Cửa hàng', category: '' },
  { to: '/phones', label: 'Điện thoại', category: 'phone' },
  { to: '/laptops', label: 'Laptop', category: 'laptop' },
  { to: '/accessories', label: 'Phụ kiện', category: 'accessories' },
];

export function SiteHeader() {
  const location = useLocation();
  const routeCategory = {
    '/phones': 'phone',
    '/laptops': 'laptop',
    '/accessories': 'accessories',
  }[location.pathname];
  const isStorePage = location.pathname === '/shop' || Boolean(routeCategory);
  const activeCategory = routeCategory || new URLSearchParams(location.search).get('category') || '';
  const isAllProducts = location.pathname === '/shop' && !activeCategory;
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { cartCount } = useCart();

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(`/shop${query ? `?search=${encodeURIComponent(query)}` : ''}`);
  };

  return (
    <>
      <div className="announcement-bar">Technology, made easier to explore <span>✳</span> Khám phá công nghệ theo cách của bạn</div>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="brand-lockup" aria-label="ProductHub trang chủ">
            <img src="/pictures/brand/producthub-logo.png" alt="ProductHub logo" />
          </Link>
          <form className="header-search" onSubmit={submitSearch}>
            <span className="search-symbol" aria-hidden="true">⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Bạn đang tìm kiếm sản phẩm nào?"
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit">Tìm kiếm</button>
          </form>
          <div className="header-actions">
            <Link to="/products" className="header-icon-link cart-header-link" aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}>
              <span className="cart-header-icon-wrap">
                <img src="/pictures/icons/cart.svg" alt="" />
                {cartCount > 0 && <b className="cart-count-badge">{cartCount > 99 ? '99+' : cartCount}</b>}
              </span>
              <small>Giỏ hàng</small>
            </Link>
            {user && isAdmin
              ? <Link to="/admin" className="header-icon-link"><span aria-hidden="true">♙</span><small>Quản trị</small></Link>
              : <Link to="/login" className="header-icon-link"><span aria-hidden="true">♙</span><small>Đăng nhập</small></Link>}
          </div>
        </div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <div className="main-nav-inner">
            {NAV_ITEMS.map((item) => {
              const active = isStorePage && (item.category ? activeCategory === item.category : isAllProducts);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link${active ? ' active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <a href="/#contact" className="nav-link">Liên hệ</a>
          </div>
        </nav>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-name">ProductHub<span>.</span></div>
          <p>Technology, made easier to explore.</p>
          <p className="footer-note">Nền tảng khám phá sản phẩm công nghệ với trải nghiệm rõ ràng, trực quan và dễ dàng.</p>
        </div>
        <div>
          <h3>Khám phá</h3>
          <Link to="/shop">Cửa hàng</Link>
          <Link to="/phones">Điện thoại</Link>
          <Link to="/laptops">Laptop</Link>
          <Link to="/accessories">Phụ kiện</Link>
          <Link to="/products">Giỏ hàng</Link>
        </div>
        <div>
          <h3>ProductHub</h3>
          <a href="/#about">Về chúng tôi</a>
          <a href="/#faq">Câu hỏi thường gặp</a>
          <a href="mailto:dainghiapham2511@gmail.com">Liên hệ</a>
          <Link to="/login">Quản trị viên</Link>
        </div>
        <div className="footer-contact">
          <h3>Kết nối</h3>
          <p>Được xây dựng tại Việt Nam.</p>
          <a href="mailto:dainghiapham2511@gmail.com">dainghiapham2511@gmail.com</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ProductHub by Kan.</span>
        <span>Thoughtfully made for curious minds.</span>
      </div>
    </footer>
  );
}
