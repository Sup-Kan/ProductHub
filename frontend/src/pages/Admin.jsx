import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoutButton from '../components/auth/LogoutButton';
import CategoryManager from '../components/admin/CategoryManager';
import ProductManager from '../components/admin/ProductManager';
import { useAuth } from '../contexts/AuthContext';

// Điều phối các phần quản trị.
function Admin() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('categories');
    const handleLogout = async () => {
        try {
            await logout();
            navigate('/', { replace: true });
        } catch (error) {
            console.error('Đăng xuất thất bại:', error);
        }
    };
    return (
        <div className="container mt-5 mb-5">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>Trang quản trị ProductHub</h1>
                    <p className="text-muted mb-0">
                        Xin chào: {user?.email}
                    </p>
                </div>

                <LogoutButton onClick={handleLogout} />
            </div>

            <hr />

            <div className="row g-4">
                <aside className="col-md-3 col-lg-2">
                    <nav className="section-nav" aria-label="Điều hướng quản trị">
                        <button type="button"
                            aria-current={activeSection === 'categories' ? 'page' : undefined}
                            onClick={() => setActiveSection('categories')}>Danh mục</button>
                        <button type="button"
                            aria-current={activeSection === 'products' ? 'page' : undefined}
                            onClick={() => setActiveSection('products')}>Danh sách sản phẩm</button>
                    </nav>
                </aside>
                <section className="col-md-9 col-lg-10">
                    <div hidden={activeSection !== 'categories'}><CategoryManager /></div>
                    <div hidden={activeSection !== 'products'}><ProductManager activeSection={activeSection} /></div>
                </section>
            </div>
        </div>
    );
}

export default Admin;
