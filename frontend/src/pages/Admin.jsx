import PageSelector from '../components/PageSelector';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoutButton from '../components/LogoutButton';
import { useAuth } from '../contexts/AuthContext';
import { useCategories } from '../contexts/CategoryContext';
import {
    getProductsPage,
    createProduct,
    updateProduct,
    deleteProduct
} from '../services/productService';

const PAGE_SIZE = 10;
const normalizeCategorySearch = (value) => value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

function Admin() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('categories');
    const { categories, categoryName, addCategory, renameCategory, deleteCategory } = useCategories();
    const [categoryInput, setCategoryInput] = useState('');
    const [categorySearch, setCategorySearch] = useState('');
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [categoryMessage, setCategoryMessage] = useState('');
    const [categoryError, setCategoryError] = useState('');
    const [savingCategory, setSavingCategory] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryNameDraft, setCategoryNameDraft] = useState('');
    const [products, setProducts] = useState([]);
    const [productSearch, setProductSearch] = useState('');
    const [page, setPage] = useState(1);
    const [displayedPage, setDisplayedPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [refresh, setRefresh] = useState(0);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const matchingCategories = categories.filter((category) =>
        normalizeCategorySearch(category.name).includes(normalizeCategorySearch(categorySearch.trim()))
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [editingProductId, setEditingProductId] = useState(null);

    const handleAddCategory = async (event) => {
        event.preventDefault();
        setCategoryError('');
        setCategoryMessage('');
        try {
            setSavingCategory(true);
            const category = await addCategory(categoryInput.trim());
            setCategoryMessage(`Đã thêm danh mục “${category.name}”.`);
            setCategoryInput('');
            setShowCategoryForm(false);
        } catch (err) {
            setCategoryError(err.response?.data?.message || err.message || 'Không thể thêm danh mục.');
        } finally {
            setSavingCategory(false);
        }
    };

    const handleRenameCategory = async (event) => {
        event.preventDefault();
        setCategoryError('');
        setCategoryMessage('');
        try {
            setSavingCategory(true);
            await renameCategory(editingCategory, categoryNameDraft.trim());
            setEditingCategory(null);
            setCategoryMessage('Đã sửa tên danh mục.');
            setRefresh((value) => value + 1);
        } catch (err) {
            setCategoryError(err.response?.data?.message || err.message || 'Không thể sửa danh mục.');
        } finally {
            setSavingCategory(false);
        }
    };

    const handleDeleteCategory = async (category) => {
        if (!window.confirm(`Bạn có chắc chắn muốn xóa danh mục “${category.name}” không?`)) return;
        setCategoryError('');
        setCategoryMessage('');
        try {
            setSavingCategory(true);
            await deleteCategory(category.id);
            if (editingCategory === category.id) setEditingCategory(null);
            setCategoryMessage('Đã xóa danh mục.');
            setRefresh((value) => value + 1);
        } catch (err) {
            setCategoryError(err.response?.data?.message || err.message || 'Không thể xóa danh mục.');
        } finally {
            setSavingCategory(false);
        }
    };


    const initialFormData = {
        name: '',
        brand: '',
        category_id: '',
        description: '',
        introduction: '',
        specifications: '',
        reference_url: '',
        reference_note: '',
        image_url: '',
        is_active: true
    };

    const [formData, setFormData] = useState(initialFormData);

    const [editFormData, setEditFormData] = useState({
        name: '',
        brand: '',
        category_id: '',
        description: '',
        introduction: '',
        specifications: '',
        reference_url: '',
        reference_note: '',
        image_url: '',
        is_active: true
    });

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/', { replace: true });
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

    const [visibilitySaving, setVisibilitySaving] = useState(null);

    const handleVisibilityChange = async (product, isActive) => {
        setVisibilitySaving(product.id);
        setError('');
        try {
            const result = await updateProduct(product.id, { is_active: isActive });
            if (!result.success) throw new Error(result.message || 'Không thể cập nhật trạng thái.');
            setProducts((previous) => previous.map((item) =>
                item.id === product.id ? { ...item, is_active: isActive } : item
            ));
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Không thể cập nhật trạng thái.');
        } finally {
            setVisibilitySaving(null);
        }
    };

    const handleCreateProduct = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setSuccessMessage('');

            const productData = {
                name: formData.name.trim(),
                brand: formData.brand.trim(),
                price: 0,
                category_id: formData.category_id,
                stock: 0,
                description: formData.description.trim(),
                introduction: formData.introduction.trim(),
                specifications: formData.specifications.trim(),
                reference_url: formData.reference_url.trim(),
                reference_note: formData.reference_note.trim(),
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

            setPage(1);
            setRefresh((value) => value + 1);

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
                brand: editFormData.brand.trim(),
                category_id: editFormData.category_id,
                description: editFormData.description.trim(),
                introduction: editFormData.introduction.trim(),
                specifications: editFormData.specifications.trim(),
                reference_url: editFormData.reference_url.trim(),
                reference_note: editFormData.reference_note.trim(),
                image_url: editFormData.image_url.trim()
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

            setRefresh((value) => value + 1);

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

            setRefresh((value) => value + 1);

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
            brand: product.brand || '',
            category_id: product.category_id || '',
            description: product.description || '',
            introduction: typeof product.introduction === 'string' ? product.introduction : '',
            specifications: typeof product.specifications === 'string' ? product.specifications : '',
            reference_url: product.reference_url || '',
            reference_note: product.reference_note || '',
            image_url: product.image_url || '',
            is_active: product.is_active ?? true
        });

        setFormError('');
        setSuccessMessage('');
        setShowForm(false);
    };

    useEffect(() => {
        if (activeSection !== 'products') return undefined;
        let cancelled = false;
        const fetchProducts = async () => {
            try {
                setError('');

                const result = await getProductsPage(page, productSearch.trim());
                if (cancelled) return;

                if (result.success) {
                    setProducts(result.data);
                    setTotal(result.total);
                    setDisplayedPage(result.page);
                    if (result.page !== page) setPage(result.page);
                } else {
                    setError('Không thể tải danh sách sản phẩm.');
                }
            } catch (err) {
                if (cancelled) return;
                console.error('Lỗi khi tải sản phẩm:', err);
                setError('Không thể kết nối đến máy chủ.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        const timer = window.setTimeout(fetchProducts, productSearch ? 300 : 0);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [activeSection, page, productSearch, refresh]);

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
            {activeSection === 'categories' && <div className="card shadow-sm mb-4">
              <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Danh mục</h5>
                <button type="button" className="btn btn-light btn-sm"
                    onClick={() => { setShowCategoryForm(!showCategoryForm); setCategoryError(''); setCategoryMessage(''); }}>
                    {showCategoryForm ? 'Đóng biểu mẫu' : '+ Thêm danh mục'}
                </button>
              </div>
              <div className="card-body">
                {showCategoryForm && (
                    <form className="mb-3" onSubmit={handleAddCategory}>
                        <label className="form-label" htmlFor="new-category">Tên danh mục</label>
                        <div className="d-flex gap-2">
                            <input id="new-category" className="form-control" value={categoryInput}
                                onChange={(event) => setCategoryInput(event.target.value)}
                                maxLength={60} required />
                            <button className="btn btn-primary text-nowrap" disabled={savingCategory} type="submit">
                                Lưu danh mục
                            </button>
                        </div>
                    </form>
                )}
                    <div className="mb-3">
                        <label className="form-label" htmlFor="category-search">Tìm kiếm danh mục</label>
                        <input id="category-search" type="search" className="form-control"
                            placeholder="Nhập tên danh mục..." value={categorySearch}
                            onChange={(event) => setCategorySearch(event.target.value)} />
                    </div>
                    <div className="list-group">
                        {matchingCategories.length === 0 && <div className="list-group-item">
                            {categorySearch.trim() ? 'Không tìm thấy danh mục phù hợp.' : 'Chưa có danh mục.'}
                        </div>}
                        {matchingCategories.map((category) => (
                            <div key={category.id} className="list-group-item">
                                {editingCategory === category.id ? (
                                    <form className="d-flex flex-wrap gap-2" onSubmit={handleRenameCategory}>
                                        <input className="form-control flex-grow-1" aria-label="Tên danh mục"
                                            value={categoryNameDraft} maxLength={60} required
                                            onChange={(event) => setCategoryNameDraft(event.target.value)} />
                                        <button type="submit" className="btn btn-primary" disabled={savingCategory}>Lưu</button>
                                        <button type="button" className="btn btn-outline-secondary" onClick={() => setEditingCategory(null)}>Hủy</button>
                                    </form>
                                ) : (
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                                        <span>{category.name}</span>
                                        <div className="d-flex gap-2">
                                            <button type="button" className="btn btn-warning btn-sm" disabled={savingCategory}
                                                onClick={() => { setEditingCategory(category.id); setCategoryNameDraft(category.name); setCategoryError(''); setCategoryMessage(''); }}>
                                                Sửa tên
                                            </button>
                                            <button type="button" className="btn btn-danger btn-sm delete-button" disabled={savingCategory}
                                                onClick={() => handleDeleteCategory(category)}>Xóa</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                {categoryError && <p className="text-danger mt-2 mb-0" role="alert">{categoryError}</p>}
                {categoryMessage && <p className="text-success mt-2 mb-0" role="status">{categoryMessage}</p>}
              </div>
            </div>}

            {/* Product management */}
            {activeSection === 'products' && <div className="card shadow-sm">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                        Danh sách sản phẩm ({total})
                    </h5>

                    <div className="d-flex gap-2">
                        <button
                            className="btn btn-light btn-sm"
                            disabled={submitting}
                            onClick={() => {
                                setShowForm(!showForm);
                                setEditingProductId(null);
                                setFormError('');
                            }}
                        >
                            {showForm ? 'Đóng biểu mẫu' : '+ Thêm sản phẩm'}
                        </button>
                        {editingProductId && (
                            <button type="button" className="btn btn-outline-light btn-sm" disabled={submitting}
                                onClick={() => { setEditingProductId(null); setFormError(''); }}>
                                Đóng chỉnh sửa
                            </button>
                        )}
                    </div>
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
                                        <label className="form-label" htmlFor="product-brand">Hãng</label>
                                        <input id="product-brand" name="brand" className="form-control"
                                            value={formData.brand} onChange={handleInputChange} />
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
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.id}>{category.name}</option>
                                            ))}
                                        </select>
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
                                        <label className="form-label" htmlFor="product-introduction">Giới thiệu sản phẩm</label>
                                        <textarea id="product-introduction" name="introduction" className="form-control" rows="4"
                                            value={formData.introduction} onChange={handleInputChange} />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" htmlFor="product-specifications">Thông số kỹ thuật</label>
                                        <textarea id="product-specifications" name="specifications" className="form-control" rows="4"
                                            value={formData.specifications} onChange={handleInputChange}
                                            placeholder={'Mỗi dòng một thông số, ví dụ\nRAM: 8 GB\nBộ nhớ: 256 GB'} />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" htmlFor="reference-url">Đường dẫn trang sản phẩm của hãng</label>
                                        <input id="reference-url" type="url" name="reference_url" className="form-control" value={formData.reference_url} onChange={handleInputChange} />
                                        <label className="form-label mt-2" htmlFor="reference-note">Ghi chú liên kết</label>
                                        <input id="reference-note" name="reference_note" className="form-control" value={formData.reference_note} onChange={handleInputChange} />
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
                                        <label className="form-label" htmlFor="edit-product-brand">Hãng</label>
                                        <input id="edit-product-brand" name="brand" className="form-control"
                                            value={editFormData.brand} onChange={handleEditInputChange} />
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
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.id}>{category.name}</option>
                                            ))}
                                        </select>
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
                                        <label className="form-label" htmlFor="edit-product-introduction">Giới thiệu sản phẩm</label>
                                        <textarea id="edit-product-introduction" name="introduction" className="form-control" rows="4"
                                            value={editFormData.introduction} onChange={handleEditInputChange} />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" htmlFor="edit-product-specifications">Thông số kỹ thuật</label>
                                        <textarea id="edit-product-specifications" name="specifications" className="form-control" rows="4"
                                            value={editFormData.specifications} onChange={handleEditInputChange}
                                            placeholder={'Mỗi dòng một thông số, ví dụ\nRAM: 8 GB\nBộ nhớ: 256 GB'} />
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label" htmlFor="edit-reference-url">Đường dẫn trang sản phẩm của hãng</label>
                                        <input id="edit-reference-url" type="url" name="reference_url" className="form-control" value={editFormData.reference_url} onChange={handleEditInputChange} />
                                        <label className="form-label mt-2" htmlFor="edit-reference-note">Ghi chú liên kết</label>
                                        <input id="edit-reference-note" name="reference_note" className="form-control" value={editFormData.reference_note} onChange={handleEditInputChange} />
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

                    <div className="mb-3">
                        <label className="form-label" htmlFor="admin-product-search">
                            Tìm trong danh sách sản phẩm
                        </label>
                        <input
                            id="admin-product-search"
                            className="form-control"
                            type="search"
                            placeholder="Nhập tên hoặc danh mục sản phẩm..."
                            value={productSearch}
                            onChange={(event) => {
                                setProductSearch(event.target.value);
                                setPage(1);
                            }}
                        />
                    </div>

                    <div className="admin-product-table-frame">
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
                            <div className="admin-product-table-scroll">
                                <table className="table table-bordered table-hover align-middle mb-0 admin-product-table">
                                    <colgroup>
                                        <col style={{ width: '6%' }} />
                                        <col style={{ width: '29%' }} />
                                        <col style={{ width: '17%' }} />
                                        <col style={{ width: '14%' }} />
                                        <col style={{ width: '12%' }} />
                                        <col style={{ width: '22%' }} />
                                    </colgroup>
                                    <thead className="table-light">
                                        <tr>
                                            <th>STT</th>
                                            <th>Tên sản phẩm</th>
                                            <th>Danh mục</th>
                                            <th>Hãng</th>
                                            <th>Hiển thị</th>
                                            <th>Thao tác</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {products.map((product, index) => (
                                            <tr key={product.id}>
                                                <td>{(displayedPage - 1) * PAGE_SIZE + index + 1}</td>

                                                <td>{product.name}</td>


                                                <td>{categoryName(product.category_id)}</td>
                                                <td>{product.brand || '—'}</td>

                                                <td>
                                                    <input type="checkbox" className="form-check-input"
                                                        aria-label={`Hiển thị ${product.name}`}
                                                        checked={product.is_active !== false}
                                                        disabled={visibilitySaving !== null}
                                                        onChange={(event) => handleVisibilityChange(product, event.target.checked)} />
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
                                                            className="btn btn-danger btn-sm delete-button"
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
                                {productSearch.trim()
                                    ? 'Không tìm thấy sản phẩm phù hợp.'
                                    : 'Chưa có sản phẩm nào.'}
                            </div>
                        )
                    )}
                    </div>
                    {!loading && !error && total > 0 && (
                        <nav className="d-flex flex-wrap justify-content-center align-items-center gap-2 mt-4" aria-label="Phân trang sản phẩm">
                            {displayedPage > 1 && <button type="button" className="btn btn-outline-secondary" onClick={() => setPage(1)}>Trang đầu</button>}
                            {displayedPage > 1 && <button type="button" className="btn btn-outline-secondary" onClick={() => setPage(displayedPage - 1)}>← Trang trước</button>}
                            
                            <PageSelector key={displayedPage} currentPage={displayedPage} totalPages={totalPages} onPageChange={setPage} />
                            {displayedPage < totalPages && <button type="button" className="btn btn-outline-secondary" onClick={() => setPage(displayedPage + 1)}>Trang tiếp theo →</button>}
                            
                            {displayedPage < totalPages && <button type="button" className="btn btn-outline-secondary" onClick={() => setPage(totalPages)}>Trang cuối</button>}
                        </nav>
                    )}
                </div>
            </div>}
                </section>
            </div>
        </div>
    );
}

export default Admin;
