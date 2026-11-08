import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllProducts, isPublicProduct } from '../services/productService';
import ProductList from '../components/ProductList';

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getAllProducts().then((r) => { if (r.success) setProducts((r.data || []).filter(isPublicProduct)); }).catch((e) => console.error('Không thể tải sản phẩm nổi bật:', e)).finally(() => setLoading(false)); }, []);
  return <div className="home-page">
    <section className="hero-section"><div className="hero-inner">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> THE ART OF DISCOVERY</div>
        <h1>Công nghệ tốt.<br/><em>Khám phá dễ dàng.</em></h1>
        <p>Khám phá thế giới điện thoại, laptop và phụ kiện được tuyển chọn. ProductHub giúp bạn tìm thấy công nghệ phù hợp, theo cách đơn giản và tinh tế hơn.</p>
        <div className="hero-buttons"><Link to="/shop" className="button-dark">Khám phá sản phẩm <span>↗</span></Link><a href="#about" className="button-text">Tìm hiểu thêm <span>↓</span></a></div>
        <div className="hero-caption"><span>01 / 03</span><span>CURATED TECHNOLOGY COLLECTION</span></div>
      </div>
      <div className="hero-visual"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-product-glow"/><div className="device-composition" aria-label="Minh họa các thiết bị công nghệ"><div className="device-phone"><div className="device-screen"><span>PH</span><i></i><b></b></div></div><div className="device-laptop"><div className="laptop-screen"><span>PRODUCT<br/>HUB.</span></div><div className="laptop-base"></div></div><div className="device-earbuds"><i></i><i></i><b></b></div></div><div className="hero-visual-label"><span>PRODUCTHUB SELECTION</span><strong>Designed for discovery.</strong></div><div className="hero-index">PH<span>—</span>001</div></div>
    </div><div className="hero-bottom-line"><span>SMARTER CHOICES START HERE</span><span>SCROLL TO EXPLORE ↓</span></div></section>

    <section className="intro-strip" id="about"><div className="section-kicker">01 — OUR APPROACH</div><div className="intro-content"><h2>Không chỉ là mua sắm.<br/><em>Là khám phá điều phù hợp.</em></h2><p>Chúng tôi tin rằng việc chọn một thiết bị công nghệ tốt không nên phức tạp. Từ thông tin sản phẩm đến cách phân loại, mọi thứ được sắp xếp để bạn dễ tìm hiểu và tự tin lựa chọn.</p></div></section>

    <section className="featured-section"><div className="section-heading"><div><div className="section-kicker">02 — THE COLLECTION</div><h2>Sản phẩm <em>nổi bật</em></h2></div><Link to="/shop" className="text-arrow">Xem tất cả sản phẩm <span>↗</span></Link></div>
      {loading ? <div className="loading-note">Đang khám phá bộ sưu tập...</div> : products.length ? <ProductList products={products.slice(0, 4)} /> : <div className="empty-note">Sản phẩm sẽ được cập nhật sớm.</div>}
    </section>

    <section className="category-section"><div className="section-kicker">03 — FIND YOUR CATEGORY</div><div className="category-heading"><h2>Tìm theo <em>nhu cầu</em></h2><p>Mỗi danh mục là một điểm bắt đầu cho hành trình khám phá của bạn.</p></div><div className="category-grid">
      <Link to="/phones" className="category-tile category-phone"><span className="category-number">01 / DEVICES</span><div><h3>Điện thoại</h3><span>Khám phá ngay ↗</span></div><div className="category-art phone-art">▯</div></Link>
      <Link to="/laptops" className="category-tile category-laptop"><span className="category-number">02 / COMPUTING</span><div><h3>Laptop</h3><span>Khám phá ngay ↗</span></div><div className="category-art laptop-art">▱</div></Link>
      <Link to="/accessories" className="category-tile category-accessories"><span className="category-number">03 / EXTRAS</span><div><h3>Phụ kiện</h3><span>Khám phá ngay ↗</span></div><div className="category-art accessory-art">◉</div></Link>
    </div></section>

    <section className="manifesto-section"><div className="manifesto-mark">“</div><div className="section-kicker">04 — THE PRODUCTHUB WAY</div><h2>Less noise.<br/><em>More clarity.</em></h2><p>Một không gian công nghệ được tạo nên để bạn tập trung vào điều quan trọng: sản phẩm, thông tin và lựa chọn của chính mình.</p><Link to="/shop" className="button-light">Bắt đầu khám phá <span>↗</span></Link></section>

    <section className="faq-section" id="faq"><div><div className="section-kicker">05 — GOOD TO KNOW</div><h2>Một vài câu hỏi<br/><em>thường gặp.</em></h2></div><div className="faq-list">
      <details><summary>ProductHub là gì? <span>＋</span></summary><p>ProductHub là nền tảng khám phá sản phẩm công nghệ, tập trung vào điện thoại, laptop và phụ kiện.</p></details>
      <details><summary>Tôi có thể tìm sản phẩm theo danh mục không? <span>＋</span></summary><p>Có. Bạn có thể lọc sản phẩm theo điện thoại, laptop hoặc phụ kiện tại trang sản phẩm.</p></details>
      <details><summary>Làm thế nào để xem thông tin chi tiết? <span>＋</span></summary><p>Chọn một sản phẩm trong danh sách để xem giá, mô tả, danh mục và tình trạng tồn kho.</p></details>
      <details><summary>Thông tin sản phẩm được quản lý như thế nào? <span>＋</span></summary><p>Dữ liệu sản phẩm được quản trị viên cập nhật và quản lý tập trung.</p></details>
    </div></section>
    <section className="contact-band" id="contact"><div><div className="section-kicker">LET'S CONNECT</div><h2>Cùng khám phá<br/><em>điều mới mẻ.</em></h2></div><a href="mailto:dainghiapham2511@gmail.com" className="button-dark">Liên hệ ProductHub <span>↗</span></a></section>
  </div>;
}
export default Home;
