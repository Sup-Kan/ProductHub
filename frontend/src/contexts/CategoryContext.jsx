// Chia sẻ danh mục và các thao tác cập nhật danh mục.
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const defaults = [
  { id: 'phone', name: 'Điện thoại' },
  { id: 'laptop', name: 'Laptop' },
  { id: 'accessories', name: 'Phụ kiện' },
];
const CategoryContext = createContext(null);

// Cung cấp danh mục và thao tác cập nhật cho các trang.
export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState(defaults);
  // Tải danh mục từ API khi khởi tạo context.
  useEffect(() => {
    let active = true;
    api.get('/categories').then(({ data }) => {
      if (active && data.success) {
        setCategories(data.data);
      }
    }).catch((error) => console.error('Không thể tải danh mục:', error));
    return () => { active = false; };
  }, []);

  // Gọi API thêm danh mục và cập nhật danh sách.
  const addCategory = async (name) => {
    const { data } = await api.post('/categories', { name });
    if (!data.success) throw new Error(data.message || 'Không thể thêm danh mục.');
    setCategories((current) => [...current.filter((item) => item.id !== data.data.id), data.data]);
    return data.data;
  };
  // Gọi API đổi tên danh mục.
  const renameCategory = async (id, name) => {
    const { data } = await api.put(`/categories/${encodeURIComponent(id)}`, { name });
    if (!data.success) throw new Error(data.message || 'Không thể sửa danh mục.');
    setCategories((current) => current.map((item) => item.id === id ? data.data : item));
    return data.data;
  };
  // Lưu trạng thái bật hoặc tắt danh mục.
  const setCategoryActive = async (id, isActive) => {
    const { data } = await api.put(`/categories/${encodeURIComponent(id)}`, { is_active: isActive });
    if (!data.success) throw new Error(data.message || 'Không thể đổi trạng thái danh mục.');
    setCategories((current) => current.map((item) => item.id === id ? data.data : item));
  };
  // Gọi API xóa danh mục và cập nhật danh sách.
  const deleteCategory = async (id) => {
    const { data } = await api.delete(`/categories/${encodeURIComponent(id)}`);
    if (!data.success) throw new Error(data.message || 'Không thể xóa danh mục.');
    setCategories((current) => current.filter((item) => item.id !== id));
  };
  const categoryName = (id) => categories.find((item) => item.id === id)?.name || id;
  return <CategoryContext.Provider value={{ categories, categoryName, addCategory, renameCategory, deleteCategory, setCategoryActive }}>{children}</CategoryContext.Provider>;
}

// Đọc context danh mục hiện tại.
export const useCategories = () => useContext(CategoryContext);
