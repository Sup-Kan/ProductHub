// Thẻ hiển thị thông tin tóm tắt của một sản phẩm.
import { Link } from 'react-router-dom';
import { getProductImage, PRODUCT_IMAGE_PLACEHOLDER } from '../../utils/productImage';
import { useCategories } from '../../contexts/CategoryContext';
import FavoriteCount from './FavoriteCount';

function ProductCard({ product }) {
  const { categoryName } = useCategories();
  const image = getProductImage(product);
  const category = categoryName(product.category_id) || 'Sản phẩm';

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-wrap">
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
        <FavoriteCount productId={product.id} />
        {/* <div className="product-card-bottom">
          <span>Thông tin sản phẩm</span>
          <Link to={`/products/${product.id}`} aria-label={`Xem ${product.name}`}>↗</Link>
        </div> */}
      </div>
    </article>
  );
}

export default ProductCard;
