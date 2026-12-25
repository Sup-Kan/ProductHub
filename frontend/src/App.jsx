// Khai báo các đường dẫn và trang tương ứng của ứng dụng.
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { SiteHeader, SiteFooter } from './components/layout/SiteLayout';
import { CategoryProvider } from './contexts/CategoryContext';
import { LibraryProvider } from './contexts/LibraryContext';
import RequireUser from './components/auth/RequireUser';
import Library from './pages/Library';
import Account from './pages/Account';

// Bọc trang công khai bằng bố cục chung.
function PublicShell({ children }) {
  return <><SiteHeader /><main>{children}</main><SiteFooter /></>;
}

// Khai báo trang tương ứng với từng đường dẫn.
function App() {
  return (
    <BrowserRouter>
      <CategoryProvider>
        <LibraryProvider>
        <Routes>
          <Route path="/" element={<PublicShell><Home /></PublicShell>} />
          <Route path="/products" element={<Navigate to="/shop" replace />} />
          <Route path="/cart" element={<Navigate to="/shop" replace />} />
          <Route path="/shop" element={<PublicShell><Products /></PublicShell>} />
          <Route path="/phones" element={<Navigate to="/shop?category=phone" replace />} />
          <Route path="/laptops" element={<Navigate to="/shop?category=laptop" replace />} />
          <Route path="/accessories" element={<Navigate to="/shop?category=accessories" replace />} />
          <Route path="/products/:id" element={<PublicShell><ProductDetail /></PublicShell>} />
          <Route path="/login" element={<PublicShell><Login /></PublicShell>} />
          <Route path="/register" element={<PublicShell><Register /></PublicShell>} />
          <Route path="/account" element={<RequireUser><PublicShell><Account /></PublicShell></RequireUser>} />
          <Route path="/library/compare" element={<Navigate to="/account" replace />} />
          {['favorites', 'history'].map((mode) => (
            <Route key={mode} path={`/library/${mode}`} element={<RequireUser><PublicShell><Library mode={mode} /></PublicShell></RequireUser>} />
          ))}
          <Route path="/admin" element={<ProtectedRoute><PublicShell><Admin /></PublicShell></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </LibraryProvider>
      </CategoryProvider>
    </BrowserRouter>
  );
}

export default App;
