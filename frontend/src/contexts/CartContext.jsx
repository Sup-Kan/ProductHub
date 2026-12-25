// Quản lý giỏ hàng, số lượng và dữ liệu giỏ được lưu trên trình duyệt.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { getPurchaseLimit, getStockLimit } from '../utils/cartLimits';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'producthub.cart.v1';

// Đọc giỏ hàng đã lưu trên trình duyệt.
function readStoredCart() {
  if (typeof window === 'undefined') return [];

  try {
    const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];

    return saved
      .filter((item) => item && item.productId !== undefined && item.productId !== null)
      .map((item) => ({
        productId: String(item.productId),
        name: String(item.name || 'Sản phẩm'),
        price: Math.max(0, Number(item.price) || 0),
        image_url: typeof item.image_url === 'string' ? item.image_url : '',
        category_id: item.category_id || '',
        stock: item.stock === null || item.stock === undefined || item.stock === ''
          ? null
          : Math.max(0, Number(item.stock) || 0),
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      }))
      .map((item) => ({ ...item, quantity: Math.max(1, Math.min(item.quantity, getPurchaseLimit(item.stock))) }));
  } catch (error) {
    console.warn('Không thể đọc giỏ hàng đã lưu:', error);
    return [];
  }
}

// Quản lý và lưu giỏ hàng dùng chung.
export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.warn('Không thể lưu giỏ hàng:', error);
    }
  }, [cartItems]);

  const addToCart = useCallback((product, requestedQuantity = 1) => {
    if (!product || product.id === undefined || product.id === null || product.is_active === false) return false;

    const productId = String(product.id);
    const stockLimit = getStockLimit(product.stock);
    const purchaseLimit = getPurchaseLimit(product.stock);
    if (stockLimit <= 0) return false;

    const quantityToAdd = Math.max(1, Math.floor(Number(requestedQuantity) || 1));
    setCartItems((currentItems) => {
      const existing = currentItems.find((item) => item.productId === productId);
      const currentQuantity = existing?.quantity || 0;
      if (currentQuantity >= purchaseLimit) return currentItems;

      const nextQuantity = Math.min(currentQuantity + quantityToAdd, purchaseLimit);
      const productSnapshot = {
        productId,
        name: product.name || 'Sản phẩm',
        price: Math.max(0, Number(product.price) || 0),
        image_url: typeof product.image_url === 'string' ? product.image_url : '',
        category_id: product.category_id || '',
        stock: Number.isFinite(stockLimit) ? stockLimit : null,
        quantity: nextQuantity,
      };

      if (existing) {
        return currentItems.map((item) => item.productId === productId ? productSnapshot : item);
      }
      return [...currentItems, productSnapshot];
    });

    // The item is accepted unless its current stock is zero; quantity is clamped inside the state update.
    return true;
  }, []);

  // Cập nhật số lượng của một sản phẩm.
  const updateQuantity = useCallback((productId, requestedQuantity) => {
    const normalizedId = String(productId);
    const quantity = Math.floor(Number(requestedQuantity));
    if (!Number.isFinite(quantity) || quantity < 1) return;

    setCartItems((currentItems) => currentItems.map((item) => {
      if (item.productId !== normalizedId) return item;
      const purchaseLimit = getPurchaseLimit(item.stock);
      return { ...item, quantity: Math.max(1, Math.min(quantity, purchaseLimit)) };
    }));
  }, []);

  const removeFromCart = useCallback((productId) => {
    const normalizedId = String(productId);
    setCartItems((currentItems) => currentItems.filter((item) => item.productId !== normalizedId));
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

  const value = useMemo(() => ({
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  }), [cartItems, cartCount, cartTotal, addToCart, updateQuantity, removeFromCart, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Đọc giỏ hàng và các thao tác hiện tại.
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart phải được sử dụng bên trong CartProvider');
  return context;
}
