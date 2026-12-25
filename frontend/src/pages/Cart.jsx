// Hiển thị giỏ hàng, cập nhật số lượng và xử lý bước xác nhận.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { getProductImage, PRODUCT_IMAGE_PLACEHOLDER } from '../utils/productImage';
import { getPurchaseLimit } from '../utils/cartLimits';

const formatPrice = (value) => new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
}).format(Number(value) || 0);

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  const itemLines = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const confirmPurchase = () => {
    if (!cartItems.length) return;

    const now = new Date();
    const orderId = `PH-${now.toISOString().slice(0, 10).replaceAll('-', '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const order = {
      id: orderId,
      createdAt: now.toISOString(),
      itemCount: cartCount,
      total: cartTotal,
      items: cartItems.map((item) => ({ ...item })),
      paymentStatus: 'Không yêu cầu thanh toán – đơn hàng mô phỏng',
    };

    try {
      const previousOrders = JSON.parse(window.localStorage.getItem('producthub.mockOrders') || '[]');
      const safePreviousOrders = Array.isArray(previousOrders) ? previousOrders : [];
      window.localStorage.setItem('producthub.mockOrders', JSON.stringify([...safePreviousOrders, order].slice(-10)));
    } catch (error) {
      console.warn('Không thể lưu lịch sử đơn hàng mô phỏng:', error);
    }

    clearCart();
    setShowConfirmation(false);
    setCompletedOrder(order);
  };

  if (completedOrder) {
    return (
      <section className="cart-page cart-complete-page">
        <div className="cart-success-panel">
          <img src="/pictures/icons/check.svg" alt="" className="cart-success-icon" />
          <div className="section-kicker">ORDER SIMULATION COMPLETE</div>
          <h1>Đã xác nhận <em>mua hàng.</em></h1>
          <p>ProductHub đã ghi nhận đơn hàng mô phỏng của bạn. Không có khoản thanh toán nào được thực hiện.</p>
          <div className="cart-order-reference">
            <span>MÃ ĐƠN HÀNG MÔ PHỎNG</span>
            <strong>{completedOrder.id}</strong>
          </div>
          <div className="cart-success-summary">
            <div><span>Số lượng sản phẩm</span><strong>{completedOrder.itemCount}</strong></div>
            <div><span>Tổng giá trị</span><strong>{formatPrice(completedOrder.total)}</strong></div>
            <div><span>Trạng thái</span><strong>Đã xác nhận</strong></div>
          </div>
          <div className="cart-success-actions">
            <Link to="/shop" className="button-dark">Tiếp tục mua sắm <span>↗</span></Link>
            <Link to="/" className="button-text">Về trang chủ <span>↗</span></Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-hero">
        <div className="section-kicker">YOUR PRODUCTHUB BAG</div>
        <h1>Giỏ hàng <em>của bạn.</em></h1>
        <p>Kiểm tra lựa chọn của bạn trước khi xác nhận đơn hàng mô phỏng.</p>
        <div className="cart-breadcrumb"><Link to="/">TRANG CHỦ</Link><span>/</span> GIỎ HÀNG</div>
      </div>

      {!cartItems.length ? (
        <div className="cart-empty-state">
          <img src="/pictures/icons/cart.svg" alt="" className="cart-empty-icon" />
          <div className="section-kicker">NOTHING HERE YET</div>
          <h2>Giỏ hàng đang <em>trống.</em></h2>
          <p>Hãy khám phá cửa hàng và thêm những sản phẩm bạn quan tâm.</p>
          <Link to="/shop" className="button-dark">Khám phá cửa hàng <span>↗</span></Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-section">
            <div className="cart-section-heading">
              <div>
                <div className="section-kicker">SELECTED ITEMS</div>
                <h2>Sản phẩm đã chọn</h2>
              </div>
              <span>{cartCount} sản phẩm</span>
            </div>

            <div className="cart-items-list">
              {cartItems.map((item) => {
                const atStockLimit = item.quantity >= getPurchaseLimit(item.stock);
                return (
                  <article className="cart-item" key={item.productId}>
                    <Link to={`/products/${item.productId}`} className="cart-item-image">
                      <img
                        src={getProductImage(item)}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
                        }}
                      />
                    </Link>
                    <div className="cart-item-info">
                      <div className="cart-item-category">{item.category_id || 'PRODUCTHUB SELECTION'}</div>
                      <Link to={`/products/${item.productId}`} className="cart-item-name">{item.name}</Link>
                      <strong className="cart-item-unit-price">{formatPrice(item.price)}</strong>
                      <div className="cart-item-controls">
                        <div className="quantity-control" aria-label={`Số lượng ${item.name}`}>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label="Giảm số lượng"
                          >−</button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            disabled={atStockLimit}
                            aria-label="Tăng số lượng"
                          >+</button>
                        </div>
                        <button type="button" className="cart-remove-button" onClick={() => removeFromCart(item.productId)}>
                          <img src="/pictures/icons/trash.svg" alt="" />
                          Xóa
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-total">
                      <span>THÀNH TIỀN</span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="cart-continue-row">
              <Link to="/shop" className="button-text">← Tiếp tục mua sắm</Link>
              <button type="button" className="cart-clear-button" onClick={clearCart}>Xóa toàn bộ giỏ hàng</button>
            </div>
          </div>

          <aside className="cart-summary">
            <div className="section-kicker">ORDER SUMMARY</div>
            <h2>Tóm tắt <em>đơn hàng.</em></h2>
            <div className="cart-summary-line"><span>Số lượng sản phẩm</span><strong>{itemLines}</strong></div>
            <div className="cart-summary-line"><span>Tạm tính</span><strong>{formatPrice(cartTotal)}</strong></div>
            <div className="cart-summary-line"><span>Phí vận chuyển</span><strong>0₫</strong></div>
            <div className="cart-summary-total"><span>Tổng cộng</span><strong>{formatPrice(cartTotal)}</strong></div>
            <p className="cart-simulation-note">Đây là quy trình mô phỏng. ProductHub không yêu cầu thông tin thanh toán và không trừ tiền.</p>
            <button type="button" className="button-dark cart-checkout-button" onClick={() => setShowConfirmation(true)}>
              Xác nhận mua hàng <span>↗</span>
            </button>
          </aside>
        </div>
      )}

      {showConfirmation && (
        <div
          className="cart-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowConfirmation(false);
          }}
        >
          <section className="cart-confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="cart-confirm-title">
            <div className="section-kicker">FINAL CHECK</div>
            <h2 id="cart-confirm-title">Xác nhận <em>đơn hàng.</em></h2>
            <p>Bạn có chắc chắn muốn xác nhận mua những sản phẩm này không?</p>
            <div className="cart-confirmation-lines">
              <div><span>Số lượng sản phẩm</span><strong>{cartCount}</strong></div>
              <div><span>Tổng tiền</span><strong>{formatPrice(cartTotal)}</strong></div>
            </div>
            <p className="cart-simulation-note">Đơn hàng chỉ được ghi nhận để mô phỏng trải nghiệm. Không có thanh toán thực tế.</p>
            <div className="cart-modal-actions">
              <button type="button" className="cart-modal-cancel" onClick={() => setShowConfirmation(false)}>Quay lại</button>
              <button type="button" className="button-dark" onClick={confirmPurchase}>Xác nhận mua <span>↗</span></button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default Cart;
