// Biểu mẫu thêm và sửa sản phẩm.
export default function ProductForms({ showForm, formData, handleInputChange, handleCreateProduct, submitting, formError, setShowForm, setFormError, setFormData, initialFormData, editingProductId, editFormData, handleEditInputChange, handleUpdateProduct, setEditingProductId, categories }) {
    return (<>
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

    </>);
}
