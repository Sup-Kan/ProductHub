// Ô nhập số trang và nút chuyển đến trang đã chọn.
import { useState } from 'react';

// Hiển thị ô nhập số trang.
function PageSelector({ currentPage, totalPages, onPageChange }) {
  const [value, setValue] = useState(String(currentPage));

  // Kiểm tra số trang và chuyển đến trang đó.
  const handleSubmit = (event) => {
    event.preventDefault();
    const nextPage = Number(value);
    if (Number.isInteger(nextPage) && nextPage >= 1 && nextPage <= totalPages) {
      onPageChange(nextPage);
    }
  };

  return (
    <form className="d-inline-flex align-items-center gap-2" onSubmit={handleSubmit}>
      <label className="d-inline-flex align-items-center gap-2">
        Trang
        <input className="form-control" style={{ width: '5.5rem' }} type="number"
          min="1" max={totalPages} step="1" required value={value}
          onChange={(event) => setValue(event.target.value)} />
      </label>
      <span>/ {totalPages}</span>
      <button type="submit" className="btn btn-outline-secondary">Chọn</button>
    </form>
  );
}

export default PageSelector;
