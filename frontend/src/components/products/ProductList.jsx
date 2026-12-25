// Sắp xếp các thẻ sản phẩm thành danh sách.
import ProductCard from './ProductCard';
function ProductList({ products }) {
  if (!products || !products.length) return <div className="empty-note">Chưa có sản phẩm nào.</div>;
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
export default ProductList;
