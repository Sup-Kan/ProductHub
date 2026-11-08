import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import ProtectedRoute from './components/ProtectedRoute';
import { SiteHeader, SiteFooter } from './components/SiteLayout';
import { CartProvider } from './contexts/CartContext';

function PublicShell({ children }) {
  return <><SiteHeader /><main>{children}</main><SiteFooter /></>;
}

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route path="/" element={<PublicShell><Home /></PublicShell>} />
          {/* /products is retained as the requested cart URL. */}
          <Route path="/products" element={<PublicShell><Cart /></PublicShell>} />
          <Route path="/cart" element={<Navigate to="/products" replace />} />
          {/* The actual product catalogue now lives at /shop. */}
          <Route path="/shop" element={<PublicShell><Products /></PublicShell>} />
          <Route path="/phones" element={<Navigate to="/shop?category=phone" replace />} />
          <Route path="/laptops" element={<Navigate to="/shop?category=laptop" replace />} />
          <Route path="/accessories" element={<Navigate to="/shop?category=accessories" replace />} />
          <Route path="/products/:id" element={<PublicShell><ProductDetail /></PublicShell>} />
          <Route path="/login" element={<PublicShell><Login /></PublicShell>} />
          <Route path="/admin" element={<ProtectedRoute><PublicShell><Admin /></PublicShell></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
