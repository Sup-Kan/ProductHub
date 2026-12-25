// Hiển thị thông tin chi tiết và các thao tác với một sản phẩm.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../services/productService';
import { getProductImage, PRODUCT_IMAGE_PLACEHOLDER } from '../utils/productImage';
import { useCategories } from '../contexts/CategoryContext';
import { useAuth } from '../contexts/AuthContext';
import { useLibrary } from '../contexts/libraryStore';
import LibraryActions from '../components/library/LibraryActions';
import ProductComments from '../components/products/ProductComments';
import FavoriteCount from '../components/products/FavoriteCount';

function ProductDetail() {
  const { categoryName } = useCategories();
  const { id } = useParams();
  const { user } = useAuth();
  const { recordView } = useLibrary();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id]);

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

  useEffect(() => {
    if (user && product?.id === id) recordView(id);
  }, [user, product, id, recordView]);

  if (loading) return <div className="detail-state">Đang tải thông tin sản phẩm...</div>;
  if (error || !product) {
    return (
      <div className="detail-state">
        <p>{error || 'Không tìm thấy sản phẩm.'}</p>
        <Link to="/shop" className="button-dark">Quay lại danh mục ↗</Link>
      </div>
    );
  }

  const category = categoryName(product.category_id);
  const image = getProductImage(product);
  const specLabels = {
    ram: 'RAM', storage: 'Bộ nhớ', screen: 'Màn hình', os: 'Hệ điều hành', battery: 'Pin',
    weight: 'Trọng lượng', chip: 'Chip', camera: 'Camera', cpu: 'CPU', gpu: 'GPU',
    connectivity: 'Kết nối', type: 'Loại', charging: 'Sạc', anc: 'Chống ồn', ports: 'Cổng kết nối',
    water_resistance: 'Kháng nước', dpi: 'DPI', compatibility: 'Tương thích', capacity: 'Dung lượng',
    material: 'Chất liệu', polling_rate: 'Tần số phản hồi', layout: 'Bố cục', switch: 'Switch',
    power: 'Công suất', technology: 'Công nghệ', protocol: 'Giao thức', output_power: 'Công suất đầu ra',
    safety: 'An toàn', data_speed: 'Tốc độ dữ liệu', cable_length: 'Chiều dài cáp', protection: 'Bảo vệ',
    zipper: 'Khóa kéo', compartments: 'Ngăn chứa', interface: 'Giao diện kết nối',
    read_speed: 'Tốc độ đọc', write_speed: 'Tốc độ ghi', durability: 'Độ bền',
  };
  const specifications = typeof product.specifications === 'string' && product.specifications.trim()
    ? product.specifications.split('\n').map((line) => line.trim()).filter(Boolean)
    : Object.entries(product.specs && typeof product.specs === 'object' ? product.specs : {})
      .map(([key, value]) => `${specLabels[key] || key}: ${value}`);
  const referenceUrl = typeof product.reference_url === 'string' && /^https?:\/\//i.test(product.reference_url)
    ? product.reference_url : '';

  return (
    <div className="detail-page">
      <div className="detail-breadcrumb">
        <Link to="/">TRANG CHỦ</Link><span>/</span><Link to="/shop">DANH MỤC</Link><span>/</span>{product.name}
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
          {/* <div className="section-kicker">{category || 'PRODUCT'} — SELECTED ITEM</div> */}
          <h1>{product.name}</h1>
          <FavoriteCount productId={product.id} />
          <LibraryActions product={product} />
          <section className="detail-introduction" aria-label="Giới thiệu sản phẩm">
            <h2>Giới thiệu sản phẩm</h2>
            <p className="detail-description">{product.introduction || product.description || 'Thông tin chi tiết về sản phẩm đang được cập nhật.'}</p>
          </section>
          <div className="detail-specs">
            <div><span>HÃNG</span><strong>{product.brand || 'Đang cập nhật'}</strong></div>
            <div><span>DANH MỤC</span><strong>{category}</strong></div>
          </div>
          <section className="detail-technical-specs" aria-label="Thông số kỹ thuật">
            <h2>Thông số kỹ thuật</h2>
            {specifications.length > 0 ? (
              <dl>
                {specifications.map((line, index) => {
                  const separator = line.indexOf(':');
                  return (
                    <div key={index}>
                      <dt>{separator > 0 ? line.slice(0, separator).trim() : `Thông số ${index + 1}`}</dt>
                      <dd>{separator > 0 ? line.slice(separator + 1).trim() : line}</dd>
                    </div>
                  );
                })}
              </dl>
            ) : <p>Thông số kỹ thuật đang được cập nhật.</p>}
          </section>
          {referenceUrl && (
            <section className="detail-reference" aria-label="Trang sản phẩm của hãng">
              {/* <h2>Trang sản phẩm của hãng</h2> */}
              <a href={referenceUrl} target="_blank" rel="noreferrer" className="button-dark">Truy cập website hãng ↗</a>
              {product.reference_note && <p>{product.reference_note}</p>}
            </section>
          )}
          <Link to="/shop" className="button-text detail-back">← Quay lại danh mục</Link>
        </div>
      </div>
      <ProductComments key={id} productId={id} />
    </div>
  );
}

export default ProductDetail;
