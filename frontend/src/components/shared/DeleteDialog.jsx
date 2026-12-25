// Hộp thoại xác nhận trước khi xóa một mục.
import { useEffect, useRef } from 'react';

// Hiển thị hộp thoại xác nhận xóa.
function DeleteDialog({ name, kind, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className="admin-delete-dialog" aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description" onCancel={(event) => { event.preventDefault(); onCancel(); }}>
      <h2 id="delete-dialog-title">Xóa {kind}</h2>
      <p id="delete-dialog-description">Bạn có chắc chắn muốn xóa {kind} “{name}” không?</p>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-outline-secondary" autoFocus onClick={onCancel}>Hủy</button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>Xóa</button>
      </div>
    </dialog>
  );
}

export default DeleteDialog;
