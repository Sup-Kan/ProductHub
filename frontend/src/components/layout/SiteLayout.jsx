// Thanh điều hướng và chân trang dùng chung của cửa hàng.
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCategories } from '../../contexts/CategoryContext';
import LogoutButton from '../auth/LogoutButton';

// Hiển thị biểu tượng tài khoản.
function AccountIcon({ add = false }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10" cy="7" r="3.5" />
      <path d="M3 20v-2a7 7 0 0 1 14 0v2" />
      {add && <path d="M20 7v6m-3-3h6" />}
    </svg>
  );
}

// Hiển thị thanh điều hướng và tìm kiếm.
export function SiteHeader() {
  const { categories } = useCategories();
  const navItems = [
    { to: '/shop', label: 'Danh mục sản phẩm', category: '' },
    ...categories.map((item) => ({ to: `/shop?category=${encodeURIComponent(item.id)}`, label: item.name, category: item.id })),
  ];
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
  const { user, isAdmin, logout } = useAuth();

  // Chuyển đến cửa hàng với từ khóa tìm kiếm.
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
          {location.pathname !== '/admin' && location.pathname !== '/admin/' && <form className="header-search" onSubmit={submitSearch}>
            <span className="search-symbol" aria-hidden="true">⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Bạn đang tìm kiếm sản phẩm nào?"
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit">Tìm kiếm</button>
          </form>}
          <div className="header-actions">
            {user ? <>
              {isAdmin && <Link to="/admin" className="header-icon-link"><span aria-hidden="true">♙</span><small>Quản trị</small></Link>}
              {!isAdmin && <Link to="/account" className="header-icon-link"><span aria-hidden="true">♙</span><small>Tài khoản</small></Link>}
              {/* {isAdmin && <LogoutButton className="logout-button--header" onClick={async () => { await logout(); navigate('/'); }} />} */}
            </> : <>
              <Link to="/login" className="header-icon-link"><AccountIcon /><small>Đăng nhập</small></Link>
              <Link to="/register" className="header-icon-link"><AccountIcon add /><small>Đăng ký</small></Link>
            </>}
          </div>
        </div>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <div className="main-nav-inner">
            {navItems.map((item) => {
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
          </div>
        </nav>
      </header>
    </>
  );
}

// Hiển thị chân trang và liên kết.
export function SiteFooter() {
  const { categories } = useCategories();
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
          <Link to="/shop">Danh mục sản phẩm</Link>
          {categories.map((item) => (
            <Link key={item.id} to={`/shop?category=${encodeURIComponent(item.id)}`}>{item.name}</Link>
          ))}
        </div>
        <div>
          <h3>ProductHub</h3>
          <a href="/#about">Về chúng tôi</a>
          <a href="/#faq">Câu hỏi thường gặp</a>
          <a href="mailto:Kan">Liên hệ</a>
          <Link to="/login">Quản trị viên</Link>
        </div>
        <div className="footer-contact">
          <h3>Kết nối</h3>
          <a href="mailto:Kan">Kan</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ProductHub by Kan.</span>
        <span>Được thiết kế cho những người ham tìm hiểu.</span>
      </div>
    </footer>
  );
}
