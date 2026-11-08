import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../services/productService';
import AddToCartButton from '../components/AddToCartButton';
import { getProductImage, PRODUCT_IMAGE_PLACEHOLDER } from '../utils/productImage';

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const result = await getProductById(id);
        if (result.success) setProduct(result.data);
        else setError('Không tìm thấy sản phẩm.');
      } catch (err) {
        console.error('Lỗi khi tải chi tiết sản phẩm:', err);
        setError(err.response?.status === 404 ? 'Không tìm thấy sản phẩm.' : 'Không thể tải thông tin sản phẩm.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const price = (value) => new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value || 0);

  if (loading) return <div className="detail-state">Đang tải thông tin sản phẩm...</div>;
  if (error || !product) {
    return (
      <div className="detail-state">
        <p>{error || 'Không tìm thấy sản phẩm.'}</p>
        <Link to="/shop" className="button-dark">Quay lại cửa hàng ↗</Link>
      </div>
    );
  }

  const category = ({ phone: 'Điện thoại', laptop: 'Laptop', accessories: 'Phụ kiện' })[product.category_id]
    || product.category_id;
  const image = getProductImage(product);
  const hasStockValue = product.stock !== null && product.stock !== undefined && product.stock !== '';
  const outOfStock = hasStockValue && Number(product.stock) <= 0;

  return (
    <div className="detail-page">
      <div className="detail-breadcrumb">
        <Link to="/">TRANG CHỦ</Link><span>/</span><Link to="/shop">CỬA HÀNG</Link><span>/</span>{product.name}
      </div>
      <div className="detail-layout">
        <div className="detail-image">
          <span className="detail-image-index">PRODUCTHUB / OBJECT NO. {String(product.id).slice(0, 6).toUpperCase()}</span>
          <img
            src={image}
            alt={product.name}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
            }}
          />
        </div>
        <div className="detail-info">
          <div className="section-kicker">{category || 'PRODUCT'} — SELECTED ITEM</div>
          <h1>{product.name}</h1>
          <div className="detail-price">{price(product.price)}</div>
          <p className="detail-description">{product.description || 'Thông tin chi tiết về sản phẩm đang được cập nhật.'}</p>
          <div className="detail-specs">
            <div><span>DANH MỤC</span><strong>{category}</strong></div>
            <div><span>TÌNH TRẠNG</span><strong>{product.is_active === false ? 'Ngừng kinh doanh' : 'Đang kinh doanh'}</strong></div>
            <div><span>SỐ LƯỢNG</span><strong>{product.stock ?? '—'} sản phẩm</strong></div>
          </div>
          <div className="detail-purchase">
            <AddToCartButton product={product} />
            {outOfStock && <span className="detail-stock-note">Sản phẩm hiện đã hết hàng.</span>}
          </div>
          <div className="detail-note">Thông tin sản phẩm được cung cấp bởi ProductHub. Vui lòng liên hệ để được hỗ trợ thêm.</div>
          <Link to="/shop" className="button-text detail-back">← Quay lại cửa hàng</Link>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
