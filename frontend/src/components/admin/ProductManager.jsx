import * as TableCells from '../shared/TableCells';
import ProductForms from './ProductForms';
import { useEffect, useState } from 'react';
import DeleteDialog from '../shared/DeleteDialog';
import PageSelector from '../shared/PageSelector';
import { useCategories } from '../../contexts/CategoryContext';
import { getProductsPage, createProduct, updateProduct, deleteProduct } from '../../services/productService';

const PAGE_SIZE = 10;

// Quản lý sản phẩm và biểu mẫu trong trang quản trị.
export default function ProductManager({ activeSection }) {
    const { categories, categoryName } = useCategories();
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [products, setProducts] = useState([]);
    const [productSearch, setProductSearch] = useState('');
    const [page, setPage] = useState(1);
    const [displayedPage, setDisplayedPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [refresh, setRefresh] = useState(0);
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [editingProductId, setEditingProductId] = useState(null);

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

    // Cập nhật dữ liệu biểu mẫu thêm sản phẩm.
    const handleInputChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const [visibilitySaving, setVisibilitySaving] = useState(null);

    // Lưu trạng thái hiển thị của sản phẩm qua API.
    // Lưu trạng thái hiển thị sản phẩm.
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

    // Gom dữ liệu biểu mẫu và gửi yêu cầu tạo sản phẩm.
    // Gửi dữ liệu biểu mẫu để tạo sản phẩm.
    const handleCreateProduct = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setSuccessMessage('');

            // Chuẩn bị các trường từ biểu mẫu trước khi gửi API.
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

            // Tạo sản phẩm và kiểm tra kết quả trả về.
            const result = await createProduct(productData);

            if (!result.success) {
                setFormError(
                    result.message || 'Không thể thêm sản phẩm.'
                );
                return;
            }

            // Đóng biểu mẫu và tải lại danh sách sau khi tạo thành công.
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

    // Cập nhật dữ liệu biểu mẫu sửa sản phẩm.
    const handleEditInputChange = (event) => {
        const { name, value, type, checked } = event.target;

        setEditFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Gửi các trường đã chỉnh sửa rồi tải lại danh sách.
    // Gửi các thay đổi của sản phẩm.
    const handleUpdateProduct = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setSuccessMessage('');

            // Gom các trường đã chỉnh sửa để gửi cập nhật.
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

            // Gửi thay đổi cho sản phẩm đang được sửa.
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

    // Xóa sản phẩm sau khi người dùng xác nhận trong hộp thoại.
    // Xóa sản phẩm sau khi xác nhận.
    const handleDeleteProduct = async (product) => {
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

    // Đưa thông tin sản phẩm vào biểu mẫu sửa.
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

    return (<>
            {deleteTarget && <DeleteDialog name={deleteTarget.item.name} kind={deleteTarget.kind}
                onCancel={() => setDeleteTarget(null)} onConfirm={() => {
                    const item = deleteTarget.item;
                    setDeleteTarget(null);
                    handleDeleteProduct(item);
                }} />}
            <div className="card shadow-sm">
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

                    <ProductForms {...{ showForm, formData, handleInputChange, handleCreateProduct, submitting, formError, setShowForm, setFormError, setFormData, initialFormData, editingProductId, editFormData, handleEditInputChange, handleUpdateProduct, setEditingProductId, categories }} />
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
                                                <TableCells.CheckboxCell
                                                    checked={product.is_active !== false}
                                                    disabled={visibilitySaving !== null}
                                                    label={`Hiển thị ${product.name}`}
                                                    onChange={(checked) => handleVisibilityChange(product, checked)}
                                                />
                                                <TableCells.ActionCell
                                                    onEdit={() => handleEditClick(product)}
                                                    onDelete={() => setDeleteTarget({ kind: 'sản phẩm', item: product })}
                                                />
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
            </div>
    </>);
}
