import { Link } from 'react-router-dom';
import AddToCartButton from './AddToCartButton';
import { getProductImage, PRODUCT_IMAGE_PLACEHOLDER } from '../utils/productImage';

function ProductCard({ product }) {
  const formatPrice = (price) => new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(price || 0);
  const image = getProductImage(product);
  const category = ({ phone: 'Điện thoại', laptop: 'Laptop', accessories: 'Phụ kiện' })[product.category_id]
    || product.category_id
    || 'Sản phẩm';

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-wrap">
        <span className="product-tag">CURATED</span>
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER;
          }}
        />
        <span className="product-quick-view">Xem chi tiết ↗</span>
      </Link>
      <div className="product-card-info">
        <div className="product-category">{category}</div>
        <Link to={`/products/${product.id}`} className="product-name">{product.name}</Link>
        <div className="product-card-bottom">
          <strong>{formatPrice(product.price)}</strong>
          <Link to={`/products/${product.id}`} aria-label={`Xem ${product.name}`}>↗</Link>
        </div>
        <AddToCartButton product={product} compact />
      </div>
    </article>
  );
}

export default ProductCard;
