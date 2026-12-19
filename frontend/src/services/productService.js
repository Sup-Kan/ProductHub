import api from './api';

// Lấy danh sách sản phẩm
export const getAllProducts = async () => {
    const response = await api.get('/products');
    return response.data;
};

export const getProductsPage = async (page, search = '') => {
    const response = await api.get('/products', { params: { page, search } });
    return response.data;
};

// Lấy thông tin một sản phẩm
export const getProductById = async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
};

// Thêm sản phẩm
export const createProduct = async (productData) => {
    const response = await api.post('/products', productData);
    return response.data;
};

// Cập nhật sản phẩm
export const updateProduct = async (productId, productData) => {
    const response = await api.put(`/products/${productId}`, productData);
    return response.data;
};

// Xóa sản phẩm
export const deleteProduct = async (productId) => {
    const response = await api.delete(`/products/${productId}`);
    return response.data;
};

// Chỉ dùng cho trang công khai: ẩn sản phẩm ngừng kinh doanh (Admin vẫn dùng getAllProducts)
export const isPublicProduct = (product) => product.is_active !== false;
