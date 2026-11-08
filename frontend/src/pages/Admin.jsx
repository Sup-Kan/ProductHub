
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
    getAllProducts,
    createProduct,
    updateProduct,
    deleteProduct
} from '../services/productService';


function Admin() {
    const { user, logout } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [editingProductId, setEditingProductId] = useState(null);


    const initialFormData = {
        name: '',
        price: '',
        category_id: '',
        stock: '',
        description: '',
        image_url: '',
        is_active: true
    };

    const [formData, setFormData] = useState(initialFormData);

    const [editFormData, setEditFormData] = useState({
        name: '',
        price: '',
        category_id: '',
        stock: '',
        description: '',
        image_url: '',
        is_active: true
    });

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error('Đăng xuất thất bại:', error);
        }
    };

    const handleInputChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleCreateProduct = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setSuccessMessage('');

            const productData = {
                name: formData.name.trim(),
                price: Number(formData.price),
                category_id: formData.category_id,
                stock: Number(formData.stock),
                description: formData.description.trim(),
                image_url: formData.image_url.trim(),
                is_active: formData.is_active
            };

            const result = await createProduct(productData);

            if (!result.success) {
                setFormError(
                    result.message || 'Không thể thêm sản phẩm.'
                );
                return;
            }

            setSuccessMessage(result.message);

            setFormData(initialFormData);
            setShowForm(false);

            // Tải lại danh sách từ Backend
            try {
                const refreshed = await getAllProducts();

                if (refreshed.success) {
                    setProducts(refreshed.data);
                }
            } catch (refreshError) {
                console.error(
                    'Không thể làm mới danh sách:',
                    refreshError
                );
            }

        } catch (err) {
            console.error('Lỗi khi thêm sản phẩm:', err);

            setFormError(
                err.response?.data?.message ||
                'Không thể kết nối đến máy chủ.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditInputChange = (event) => {
        const { name, value, type, checked } = event.target;

        setEditFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleUpdateProduct = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setSuccessMessage('');

            const productData = {
                name: editFormData.name.trim(),
                price: Number(editFormData.price),
                category_id: editFormData.category_id,
                stock: Number(editFormData.stock),
                description: editFormData.description.trim(),
                image_url: editFormData.image_url.trim(),
                is_active: editFormData.is_active
            };

            const result = await updateProduct(
                editingProductId,
                productData
            );

            if (!result.success) {
                setFormError(
                    result.message || 'Không thể cập nhật sản phẩm.'
                );
                return;
            }

            setSuccessMessage(result.message);
            setEditingProductId(null);

            const refreshed = await getAllProducts();

            if (refreshed.success) {
                setProducts(refreshed.data);
            }

        } catch (err) {
            console.error('Lỗi khi cập nhật sản phẩm:', err);

            setFormError(
                err.response?.data?.message ||
                'Không thể kết nối đến máy chủ.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteProduct = async (product) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa sản phẩm "${product.name}" không?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError('');

            const result = await deleteProduct(product.id);

            if (!result.success) {
                setError(
                    result.message || 'Không thể xóa sản phẩm.'
                );
                return;
            }

            setSuccessMessage(result.message);

            // Cập nhật lại danh sách sản phẩm
            const refreshed = await getAllProducts();

            if (refreshed.success) {
                setProducts(refreshed.data);
            }

        } catch (err) {
            console.error('Lỗi khi xóa sản phẩm:', err);

            setError(
                err.response?.data?.message ||
                'Không thể kết nối đến máy chủ.'
            );
        }
    };

    const handleEditClick = (product) => {
        setEditingProductId(product.id);

        setEditFormData({
            name: product.name || '',
            price: String(product.price ?? ''),
            category_id: product.category_id || '',
            stock: String(product.stock ?? ''),
            description: product.description || '',
            image_url: product.image_url || '',
            is_active: product.is_active ?? true
        });

        setFormError('');
        setSuccessMessage('');
        setShowForm(false);
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError('');

                const result = await getAllProducts();

                if (result.success) {
                    setProducts(result.data);
                } else {
                    setError('Không thể tải danh sách sản phẩm.');
                }
            } catch (err) {
                console.error('Lỗi khi tải sản phẩm:', err);
                setError('Không thể kết nối đến máy chủ.');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(price || 0);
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

                <button
                    className="btn btn-danger"
                    onClick={handleLogout}
                >
                    Đăng xuất
                </button>
            </div>

            <hr />

            {/* Dashboard */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="card-title">
                                Quản lý sản phẩm
                            </h5>
                            <p className="card-text text-muted">
                                Thêm, chỉnh sửa và xóa sản phẩm.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="card-title">
                                Quản lý danh mục
                            </h5>
                            <p className="card-text text-muted">
                                Theo dõi các danh mục sản phẩm.
                            </p>
                            <span className="badge bg-secondary">
                                Chưa triển khai
                            </span>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <h5 className="card-title">
                                Tài khoản quản trị
                            </h5>
                            <p className="card-text text-muted">
                                Thông tin tài khoản đang đăng nhập.
                            </p>
                            <span className="badge bg-success">
                                Admin
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Product management */}
            <div className="card shadow-sm">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                        Danh sách sản phẩm ({products.length})
                    </h5>

                    <button
                        className="btn btn-light btn-sm"
                        onClick={() => {
                            setShowForm(!showForm);
                            setFormError('');
                        }}
                    >
                        {showForm ? 'Đóng biểu mẫu' : '+ Thêm sản phẩm'}
                    </button>
                </div>

                <div className="card-body">
                    
                    {successMessage && (
                        <div className="alert alert-success">
                            {successMessage}
                        </div>
                    )}

                    {showForm && (
                        <div className="border rounded p-3 mb-4">
                            <h5 className="mb-3">Thêm sản phẩm mới</h5>

                            {formError && (
                                <div className="alert alert-danger">
                                    {formError}
                                </div>
                            )}

                            <form onSubmit={handleCreateProduct}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Tên sản phẩm *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            className="form-control"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Giá sản phẩm (VNĐ) *
                                        </label>
                                        <input
                                            type="number"
                                            name="price"
                                            className="form-control"
                                            min="0"
                                            step="1"
                                            value={formData.price}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Danh mục *
                                        </label>
                                        <select
                                            name="category_id"
                                            className="form-select"
                                            value={formData.category_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">Chọn danh mục</option>
                                            <option value="phone">Phone</option>
                                            <option value="laptop">Laptop</option>
                                            <option value="accessories">Accessories</option>
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Số lượng tồn kho *
                                        </label>
                                        <input
                                            type="number"
                                            name="stock"
                                            className="form-control"
                                            min="0"
                                            step="1"
                                            value={formData.stock}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label">
                                            Mô tả sản phẩm
                                        </label>
                                        <textarea
                                            name="description"
                                            className="form-control"
                                            rows="3"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label">
                                            URL hình ảnh
                                        </label>
                                        <input
                                            type="url"
                                            name="image_url"
                                            className="form-control"
                                            value={formData.image_url}
                                            onChange={handleInputChange}
                                            placeholder="https://example.com/image.jpg"
                                        />
                                    </div>

                                    <div className="col-12">
                                        <div className="form-check">
                                            <input
                                                type="checkbox"
                                                name="is_active"
                                                className="form-check-input"
                                                id="is_active"
                                                checked={formData.is_active}
                                                onChange={handleInputChange}
                                            />
                                            <label
                                                className="form-check-label"
                                                htmlFor="is_active"
                                            >
                                                Đang kinh doanh
                                            </label>
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <button
                                            type="submit"
                                            className="btn btn-primary me-2"
                                            disabled={submitting}
                                        >
                                            {submitting
                                                ? 'Đang thêm...'
                                                : 'Lưu sản phẩm'}
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setShowForm(false);
                                                setFormError('');
                                                setFormData(initialFormData);
                                            }}
                                            disabled={submitting}
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}

                    
                    {editingProductId && (
                        <div className="border rounded p-3 mb-4">
                            <h5 className="mb-3">Chỉnh sửa sản phẩm</h5>

                            {formError && (
                                <div className="alert alert-danger">
                                    {formError}
                                </div>
                            )}

                            <form onSubmit={handleUpdateProduct}>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Tên sản phẩm *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            className="form-control"
                                            value={editFormData.name}
                                            onChange={handleEditInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Giá sản phẩm (VNĐ) *
                                        </label>
                                        <input
                                            type="number"
                                            name="price"
                                            className="form-control"
                                            min="0"
                                            step="1"
                                            value={editFormData.price}
                                            onChange={handleEditInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Danh mục *
                                        </label>
                                        <select
                                            name="category_id"
                                            className="form-select"
                                            value={editFormData.category_id}
                                            onChange={handleEditInputChange}
                                            required
                                        >
                                            <option value="">Chọn danh mục</option>
                                            <option value="phone">Phone</option>
                                            <option value="laptop">Laptop</option>
                                            <option value="accessories">Accessories</option>
                                        </select>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Số lượng tồn kho *
                                        </label>
                                        <input
                                            type="number"
                                            name="stock"
                                            className="form-control"
                                            min="0"
                                            step="1"
                                            value={editFormData.stock}
                                            onChange={handleEditInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label">
                                            Mô tả sản phẩm
                                        </label>
                                        <textarea
                                            name="description"
                                            className="form-control"
                                            rows="3"
                                            value={editFormData.description}
                                            onChange={handleEditInputChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label">
                                            URL hình ảnh
                                        </label>
                                        <input
                                            type="url"
                                            name="image_url"
                                            className="form-control"
                                            value={editFormData.image_url}
                                            onChange={handleEditInputChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <div className="form-check">
                                            <input
                                                type="checkbox"
                                                name="is_active"
                                                className="form-check-input"
                                                id="edit_is_active"
                                                checked={editFormData.is_active}
                                                onChange={handleEditInputChange}
                                            />
                                            <label
                                                className="form-check-label"
                                                htmlFor="edit_is_active"
                                            >
                                                Đang kinh doanh
                                            </label>
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <button
                                            type="submit"
                                            className="btn btn-primary me-2"
                                            disabled={submitting}
                                        >
                                            {submitting
                                                ? 'Đang cập nhật...'
                                                : 'Lưu thay đổi'}
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setEditingProductId(null);
                                                setFormError('');
                                            }}
                                            disabled={submitting}
                                        >
                                            Hủy
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}

                    {loading && (
                        <div className="text-center py-4">
                            <div
                                className="spinner-border text-primary"
                                role="status"
                            >
                                <span className="visually-hidden">
                                    Loading...
                                </span>
                            </div>
                            <p className="mt-2 mb-0">
                                Đang tải sản phẩm...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger mb-0">
                            {error}
                        </div>
                    )}

                    {!loading && !error && (
                        products.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-bordered table-hover align-middle mb-0">
                                    <thead className="table-light">
                                        <tr>
                                            <th>STT</th>
                                            <th>Tên sản phẩm</th>
                                            <th>Giá</th>
                                            <th>Danh mục</th>
                                            <th>Tồn kho</th>
                                            <th>Trạng thái</th>
                                            <th>Thao tác</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {products.map((product, index) => (
                                            <tr key={product.id}>
                                                <td>{index + 1}</td>

                                                <td>{product.name}</td>

                                                <td>
                                                    {formatPrice(product.price)}
                                                </td>

                                                <td>{product.category_id}</td>

                                                <td>{product.stock}</td>

                                                {/* Cột Trạng thái */}
                                                <td>
                                                    {product.is_active ? (
                                                        <span className="badge bg-success">
                                                            Đang hoạt động
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-secondary">
                                                            Ngừng hoạt động
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Cột Thao tác */}
                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <button
                                                            className="btn btn-warning btn-sm"
                                                            onClick={() => handleEditClick(product)}
                                                        >
                                                            Chỉnh sửa
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() => handleDeleteProduct(product)}
                                                        >
                                                            Xóa
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="alert alert-info mb-0">
                                Chưa có sản phẩm nào.
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}

export default Admin;
