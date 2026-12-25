// Hiển thị và quản lý phần bình luận của sản phẩm.
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function ProductComments({ productId }) {
  const { user } = useAuth();
  const location = useLocation();
  const key = `producthub-comments:${productId}`;
  const [comments, setComments] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return Array.isArray(stored) ? stored : [];
    } catch { return []; }
  });
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const save = (next) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setComments(next);
      setError('');
      return true;
    } catch {
      setError('Không thể lưu bình luận trên trình duyệt.');
      return false;
    }
  };
  const submit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!user || !text) return;
    let name = user.displayName || user.email?.split('@')[0] || 'Người dùng';
    try {
      const profile = JSON.parse(localStorage.getItem(`producthub-profile:${user.uid}`));
      if (profile?.name) name = profile.name;
    } catch { /* Use the account name. */ }
    const comment = { id: crypto.randomUUID(), authorId: user.uid, name, text, date: new Date().toISOString() };
    if (save([comment, ...comments])) setDraft('');
  };

  return (
    <section className="product-comments" aria-label="Bình luận">
      <h2>Bình luận</h2>
      <p className="comment-note">Bình luận hiện được lưu trên trình duyệt này.</p>
      {user ? (
        <form onSubmit={submit}>
          <label htmlFor="comment-text">Viết bình luận</label>
          <textarea id="comment-text" value={draft} onChange={(event) => setDraft(event.target.value)}
            maxLength={1000} rows={3} required />
          <button type="submit" className="button-dark" disabled={!draft.trim()}>Gửi bình luận</button>
        </form>
      ) : <Link className="library-login-link" to="/login" state={{ from: location.pathname }}>Đăng nhập để bình luận</Link>}
      {error && <p role="alert">{error}</p>}
      {!comments.length && <p>Chưa có bình luận.</p>}
      <div className="comment-list">
        {comments.map((comment) => (
          <article key={comment.id}>
            <strong>{comment.name}</strong>
            <time dateTime={comment.date}>{new Date(comment.date).toLocaleDateString('vi-VN')}</time>
            <p>{comment.text}</p>
            {user?.uid === comment.authorId && <button type="button" className="delete-button"
              onClick={() => save(comments.filter((item) => item.id !== comment.id))}>Xóa</button>}
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProductComments;
