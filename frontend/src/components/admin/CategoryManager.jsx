import { useState } from 'react';
import DeleteDialog from '../shared/DeleteDialog';
import { useCategories } from '../../contexts/CategoryContext';

// Chuẩn hóa tên danh mục để tìm kiếm không dấu.
const normalizeCategorySearch = (value) => value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

// Quản lý danh mục trong trang quản trị.
export default function CategoryManager() {
    const { categories, addCategory, renameCategory, deleteCategory, setCategoryActive } = useCategories();
    const [categoryInput, setCategoryInput] = useState('');
    const [categorySearch, setCategorySearch] = useState('');
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [categoryMessage, setCategoryMessage] = useState('');
    const [categoryError, setCategoryError] = useState('');
    const [savingCategory, setSavingCategory] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryNameDraft, setCategoryNameDraft] = useState('');
    const matchingCategories = categories.filter((category) =>
        normalizeCategorySearch(category.name).includes(normalizeCategorySearch(categorySearch.trim()))
    );
    // Gửi tên để thêm danh mục.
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

    // Lưu tên danh mục đã sửa.
    const handleRenameCategory = async (event) => {
        event.preventDefault();
        setCategoryError('');
        setCategoryMessage('');
        try {
            setSavingCategory(true);
            await renameCategory(editingCategory, categoryNameDraft.trim());
            setEditingCategory(null);
            setCategoryMessage('Đã sửa tên danh mục.');
        } catch (err) {
            setCategoryError(err.response?.data?.message || err.message || 'Không thể sửa danh mục.');
        } finally {
            setSavingCategory(false);
        }
    };

    const [deleteTarget, setDeleteTarget] = useState(null);

    // Xóa danh mục sau khi xác nhận.
    const handleDeleteCategory = async (category) => {
        setCategoryError('');
        setCategoryMessage('');
        try {
            setSavingCategory(true);
            await deleteCategory(category.id);
            if (editingCategory === category.id) setEditingCategory(null);
            setCategoryMessage('Đã xóa danh mục.');
        } catch (err) {
            setCategoryError(err.response?.data?.message || err.message || 'Không thể xóa danh mục.');
        } finally {
            setSavingCategory(false);
        }
    };


    return (<>
            {deleteTarget && <DeleteDialog name={deleteTarget.item.name} kind={deleteTarget.kind}
                onCancel={() => setDeleteTarget(null)} onConfirm={() => {
                    const item = deleteTarget.item;
                    setDeleteTarget(null);
                    handleDeleteCategory(item);
                }} />}
            <div className="card shadow-sm mb-4">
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
                    <div className="table-responsive">
                      <table className="table table-bordered align-middle text-center category-table">
                        <thead className="table-light">
                          <tr><th>Tên danh mục</th><th>Hiển thị</th><th>Thao tác</th></tr>
                        </thead>
                        <tbody>
                          {matchingCategories.length === 0 && <tr><td colSpan={3}>
                            {categorySearch.trim() ? 'Không tìm thấy danh mục phù hợp.' : 'Chưa có danh mục.'}
                          </td></tr>}
                          {matchingCategories.map((category) => (
                            <tr key={category.id}>
                              <td>{editingCategory === category.id ? (
                                <input className="form-control" aria-label="Tên danh mục" value={categoryNameDraft}
                                  maxLength={60} onChange={(event) => setCategoryNameDraft(event.target.value)} />
                              ) : category.name}</td>
                              <td>
                                <div className="form-check">
                                  <input type="checkbox" className="form-check-input"
                                    aria-label={`Bật hoặc tắt ${category.name}`}
                                    checked={category.is_active !== false} disabled={savingCategory}
                                    onChange={async (event) => {
                                      const active = event.target.checked;
                                      setSavingCategory(true);
                                      setCategoryError('');
                                      setCategoryMessage('');
                                      try {
                                        await setCategoryActive(category.id, active);
                                        setCategoryMessage('Đã cập nhật trạng thái danh mục.');
                                      } catch (err) {
                                        setCategoryError(err.response?.data?.message || err.message || 'Không thể cập nhật trạng thái.');
                                      } finally {
                                        setSavingCategory(false);
                                      }
                                    }} />
                                  
                                </div>
                              </td>
                              <td><div className="d-flex flex-wrap justify-content-center gap-2">
                                {editingCategory === category.id ? <>
                                  <button type="button" className="btn btn-primary btn-sm" disabled={savingCategory}
                                    onClick={handleRenameCategory}>Lưu</button>
                                  <button type="button" className="btn btn-outline-secondary btn-sm"
                                    onClick={() => setEditingCategory(null)}>Hủy</button>
                                </> : <>
                                  <button type="button" className="btn btn-warning btn-sm" disabled={savingCategory}
                                    onClick={() => { setEditingCategory(category.id); setCategoryNameDraft(category.name); setCategoryError(''); setCategoryMessage(''); }}>
                                    Sửa tên
                                  </button>
                                  <button type="button" className="btn btn-danger btn-sm delete-button" disabled={savingCategory}
                                    onClick={() => setDeleteTarget({ kind: 'danh mục', item: category })}>Xóa</button>
                                </>}
                              </div></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                {categoryError && <p className="text-danger mt-2 mb-0" role="alert">{categoryError}</p>}
                {categoryMessage && <p className="text-success mt-2 mb-0" role="status">{categoryMessage}</p>}
              </div>
            </div>
    </>);
}
