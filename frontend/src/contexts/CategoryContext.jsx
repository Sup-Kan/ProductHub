import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const defaults = [
  { id: 'phone', name: 'Điện thoại' },
  { id: 'laptop', name: 'Laptop' },
  { id: 'accessories', name: 'Phụ kiện' },
];
const CategoryContext = createContext(null);

export function CategoryProvider({ children }) {
  const [categories, setCategories] = useState(defaults);
  useEffect(() => {
    let active = true;
    api.get('/categories').then(({ data }) => {
      if (active && data.success) {
        setCategories(data.data);
      }
    }).catch((error) => console.error('Không thể tải danh mục:', error));
    return () => { active = false; };
  }, []);

  const addCategory = async (name) => {
    const { data } = await api.post('/categories', { name });
    if (!data.success) throw new Error(data.message || 'Không thể thêm danh mục.');
    setCategories((current) => [...current.filter((item) => item.id !== data.data.id), data.data]);
    return data.data;
  };
  const renameCategory = async (id, name) => {
    const { data } = await api.put(`/categories/${encodeURIComponent(id)}`, { name });
    if (!data.success) throw new Error(data.message || 'Không thể sửa danh mục.');
    setCategories((current) => current.map((item) => item.id === id ? data.data : item));
    return data.data;
  };
  const deleteCategory = async (id) => {
    const { data } = await api.delete(`/categories/${encodeURIComponent(id)}`);
    if (!data.success) throw new Error(data.message || 'Không thể xóa danh mục.');
    setCategories((current) => current.filter((item) => item.id !== id));
  };
  const categoryName = (id) => categories.find((item) => item.id === id)?.name || id;
  return <CategoryContext.Provider value={{ categories, categoryName, addCategory, renameCategory, deleteCategory }}>{children}</CategoryContext.Provider>;
}

export const useCategories = () => useContext(CategoryContext);
