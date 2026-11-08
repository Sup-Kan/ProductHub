import { useState } from 'react';
import { useCart } from '../contexts/CartContext';

function AddToCartButton({ product, className = '', compact = false }) {
  const { cartItems, addToCart } = useCart();
  const [feedback, setFeedback] = useState('');
  const currentItem = cartItems.find((item) => item.productId === String(product?.id));
  const currentQuantity = currentItem?.quantity || 0;
  const hasStockValue = product?.stock !== null && product?.stock !== undefined && product?.stock !== '';
  const stockLimit = hasStockValue ? Math.max(0, Number(product.stock) || 0) : Number.POSITIVE_INFINITY;
  const isUnavailable = product?.is_active === false || stockLimit <= 0;
  const atStockLimit = currentQuantity >= stockLimit;
  const disabled = isUnavailable || atStockLimit;

  const handleAdd = () => {
    if (disabled) return;
    const added = addToCart(product, 1);
    setFeedback(added ? 'added' : 'unavailable');
  };

  let label = 'Thêm vào giỏ hàng';
  if (product?.is_active === false) label = 'Ngừng kinh doanh';
  else if (stockLimit <= 0) label = 'Hết hàng';
  else if (atStockLimit) label = 'Đã đạt số lượng tồn kho';
  else if (feedback === 'added') label = 'Đã thêm vào giỏ';

  return (
    <div className={`add-to-cart-control ${className}`.trim()}>
      <button
        type="button"
        className={`add-to-cart-button${compact ? ' compact' : ''}${feedback === 'added' ? ' is-added' : ''}`}
        onClick={handleAdd}
        disabled={disabled}
        aria-label={`Thêm ${product?.name || 'sản phẩm'} vào giỏ hàng`}
      >
        {label}
      </button>
      {feedback === 'unavailable' && (
        <span className="add-to-cart-feedback" role="status">Không thể thêm sản phẩm vào giỏ hàng.</span>
      )}
    </div>
  );
}

export default AddToCartButton;
