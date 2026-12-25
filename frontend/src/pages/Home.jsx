// Trang chủ giới thiệu sản phẩm và dẫn người dùng đến các danh mục.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllProducts, isPublicProduct } from "../services/productService";
import ProductList from "../components/products/ProductList";
import { useCategories } from "../contexts/CategoryContext";

function Home() {
  const { categories } = useCategories();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getAllProducts()
      .then((r) => {
        if (r.success) setProducts((r.data || []).filter(isPublicProduct));
      })
      .catch((e) => console.error("Không thể tải sản phẩm nổi bật:", e))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-copy">
            {/* <div className="eyebrow">
              <span className="eyebrow-line" /> THE ART OF DISCOVERY
            </div> */}
            <h1>
              <span className="hero-title-line">
                Khám phá công nghệ.
              </span><br />
              <em>theo cách của bạn.</em>
            </h1>
            <p>
              ProductHub tổng hợp thông tin giới thiệu và thông số kỹ thuật của
              điện thoại, laptop và phụ kiện trong một danh mục dễ tra cứu.
            </p>
            <div className="hero-buttons">
              <Link to="/shop" className="button-dark">
                Khám phá sản phẩm <span>↗</span>
              </Link>
              <a href="#about" className="button-text">
                Tìm hiểu thêm <span>↓</span>
              </a>
            </div>
          </div>
          <div className="hero-visual hero-visual-image">
            {/* <img
              src="/pictures/hero/hero-phone.jpg"
              alt="Hai điện thoại màu burgundy"
            /> */}
          </div>
        </div>
      </section>

      <section className="intro-strip" id="about">
        <div className="intro-content">
          <h2>Tìm đúng điều phù hợp với bạn.</h2>
          <p>
            Thông tin được sắp xếp theo danh mục để bạn dễ tìm hiểu đặc điểm
            và thông số của từng thiết bị.
          </p>
        </div>
      </section>

      <section className="featured-section">
        <div className="section-heading">
          <div>
            <h2>
              Sản phẩm <em>nổi bật</em>
            </h2>
          </div>
          <Link to="/shop" className="text-arrow">
            Xem tất cả sản phẩm <span>↗</span>
          </Link>
        </div>
        {loading ? (
          <div className="loading-note">Đang khám phá bộ sưu tập...</div>
        ) : products.length ? (
          <ProductList products={products.slice(0, 4)} />
        ) : (
          <div className="empty-note">Sản phẩm sẽ được cập nhật sớm.</div>
        )}
      </section>

      <section className="category-section">
        <div className="category-heading">
            <h2>
            Khám phá theo <em>danh mục</em>
          </h2>
          <p>
            Mỗi danh mục là một điểm bắt đầu cho hành trình khám phá của bạn.
          </p>
        </div>
        <div className="category-grid">
          {categories.map((category) => {
            const appearance = {
              phone: ['category-phone', 'phone-art', '▯'],
              laptop: ['category-laptop', 'laptop-art', '▱'],
              accessories: ['category-accessories', 'accessory-art', '◉'],
            }[category.id] || ['category-accessories', 'accessory-art', '◉'];
            return (
              <Link key={category.id} to={`/shop?category=${encodeURIComponent(category.id)}`}
                className={`category-tile ${appearance[0]}`}>
                <div><h3>{category.name}</h3><span>Khám phá ngay ↗</span></div>
                <div className={`category-art ${appearance[1]}`}>{appearance[2]}</div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="manifesto-section">
        <div className="manifesto-mark">“</div>
        <h2>
          Tối giản để bứt phá
        </h2>
        <p>
          Không gian này giúp bạn tập trung vào điều thật sự quan trọng: sản phẩm, thông tin và quyết định của chính bạn.
        </p>
        <Link to="/shop" className="button-light">
          Bắt đầu khám phá <span>↗</span>
        </Link>
      </section>

      <section className="faq-section" id="faq">
        <div>
          <h2>
            Một vài câu hỏi
            <br />
            <em>thường gặp.</em>
          </h2>
        </div>
        <div className="faq-list">
          <details>
            <summary>
              ProductHub là gì? <span>＋</span>
            </summary>
            <p>
              ProductHub là nền tảng khám phá sản phẩm công nghệ, tập trung vào
              điện thoại, laptop và phụ kiện.
            </p>
          </details>
          <details>
            <summary>
              Tôi có thể tìm sản phẩm theo danh mục không? <span>＋</span>
            </summary>
            <p>
              Có. Bạn có thể lọc sản phẩm theo điện thoại, laptop hoặc phụ kiện
              tại trang sản phẩm.
            </p>
          </details>
          <details>
            <summary>
              Làm thế nào để xem thông tin chi tiết? <span>＋</span>
            </summary>
            <p>
              Chọn một sản phẩm trong danh sách để xem phần giới thiệu, thông số
              kỹ thuật và liên kết tham khảo nếu có.
            </p>
          </details>
          <details>
            <summary>
              Thông tin sản phẩm được quản lý như thế nào? <span>＋</span>
            </summary>
            <p>
              Dữ liệu sản phẩm được quản trị viên cập nhật và quản lý tập trung.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
export default Home;
