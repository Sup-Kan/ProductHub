// Nút thêm sản phẩm vào giỏ và chọn số lượng.
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { getStockLimit, getPurchaseLimit } from '../../utils/cartLimits';

const COOLDOWN_MS = 800; // sau mỗi lần thêm, khóa nút ngắn để chống bấm liên tục

function AddToCartButton({ product, className = '', compact = false }) {
  const { cartItems, addToCart } = useCart();
  const [draft, setDraft] = useState('1');
  const [feedback, setFeedback] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [cooling, setCooling] = useState(false);
  const timers = useRef([]);
  const lockRef = useRef(false); // khóa đồng bộ: chặn cả các lần bấm dồn dập trong cùng một nhịp

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const currentItem = cartItems.find((item) => item.productId === String(product?.id));
  const inCart = currentItem?.quantity || 0;
  const stockLimit = getStockLimit(product?.stock);
  const isUnavailable = product?.is_active === false || stockLimit <= 0;
  const maxAddable = Math.max(0, getPurchaseLimit(product?.stock) - inCart);
  const atLimit = !isUnavailable && maxAddable <= 0;
  const disabled = isUnavailable || atLimit || cooling;

  const parsed = parseInt(draft, 10);
  const quantity = Math.min(Math.max(Number.isNaN(parsed) ? 1 : parsed, 1), Math.max(maxAddable, 1));

  const changeBy = (delta) => setDraft(String(Math.min(Math.max(quantity + delta, 1), Math.max(maxAddable, 1))));

  const later = (callback, delay) => {
    timers.current.push(setTimeout(callback, delay));
  };

  const handleAdd = () => {
    if (disabled || lockRef.current) return;
    const added = addToCart(product, quantity);
    if (added) {
      setFeedback('added');
      setAnnouncement(`Đã thêm ${quantity} ${product?.name || 'sản phẩm'} vào giỏ hàng`);
      setDraft('1');
      setCooling(true);
      lockRef.current = true;
      later(() => {
        lockRef.current = false;
        setCooling(false);
      }, COOLDOWN_MS);
      later(() => setFeedback(''), 2200);
    } else {
      setFeedback('unavailable');
    }
  };

  let label = 'Thêm vào giỏ hàng';
  if (product?.is_active === false) label = 'Ngừng kinh doanh';
  else if (stockLimit <= 0) label = 'Hết hàng';
  else if (atLimit) label = inCart >= stockLimit ? 'Đã đạt số lượng tồn kho' : 'Đã đạt giới hạn mỗi sản phẩm';
  else if (feedback === 'added') label = 'Đã thêm vào giỏ';

  return (
    <div className={`add-to-cart-control${compact ? ' is-compact' : ''} ${className}`.trim()}>
      <div className="add-to-cart-row">
        {!isUnavailable && !atLimit && (
          <div className="quantity-control add-to-cart-quantity" role="group" aria-label={`Số lượng ${product?.name || 'sản phẩm'} muốn thêm`}>
            <button type="button" onClick={() => changeBy(-1)} disabled={quantity <= 1} aria-label="Giảm số lượng">−</button>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={draft}
              onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 3))}
              onBlur={() => setDraft(String(quantity))}
              onKeyDown={(event) => { if (event.key === 'Enter') handleAdd(); }}
              aria-label="Số lượng"
            />
            <button type="button" onClick={() => changeBy(1)} disabled={quantity >= maxAddable} aria-label="Tăng số lượng">+</button>
          </div>
        )}
        <button
          type="button"
          className={`add-to-cart-button${compact ? ' compact' : ''}${feedback === 'added' ? ' is-added' : ''}`}
          onClick={handleAdd}
          disabled={disabled}
          aria-label={`Thêm ${quantity} ${product?.name || 'sản phẩm'} vào giỏ hàng`}
        >
          {label}
        </button>
        {inCart > 0 && <span className="add-to-cart-incart">Trong giỏ: {inCart}</span>}
      </div>
      <span className="sr-only" role="status">{announcement}</span>
      {feedback === 'unavailable' && (
        <span className="add-to-cart-feedback" role="status">Không thể thêm sản phẩm vào giỏ hàng.</span>
      )}
    </div>
  );
}

export default AddToCartButton;
