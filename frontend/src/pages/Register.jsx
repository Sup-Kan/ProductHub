// Biểu mẫu đăng ký tài khoản Firebase.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!name.trim()) { setError('Vui lòng nhập tên tài khoản.'); return; }
    if (password !== confirmation) { setError('Mật khẩu nhập lại chưa khớp.'); return; }
    setLoading(true);
    try {
      const credential = await register(email.trim(), password);
      try {
        localStorage.setItem(`producthub-profile:${credential.user.uid}`, JSON.stringify({ name: name.trim(), background: '' }));
      } catch { /* The account was created even if local storage is unavailable. */ }
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.code === 'auth/email-already-in-use' ? 'Email này đã có tài khoản.'
        : err.code === 'auth/weak-password' ? 'Mật khẩu chưa đáp ứng yêu cầu.'
        : 'Không thể tạo tài khoản. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration"><h1>ProductHub</h1><p>Lưu sản phẩm yêu thích và theo dõi lịch sử xem.</p></div>
      <div className="login-panel"><div className="login-panel-inner">
        <h2>Đăng ký tài khoản</h2>
        <p className="login-subtitle">Tạo tài khoản người dùng ProductHub.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={submit}>
          <label htmlFor="register-name">Tên tài khoản</label>
          <input id="register-name" value={name} onChange={(event) => setName(event.target.value)} required />
          <label htmlFor="register-email">Email</label>
          <input id="register-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="register-password">Mật khẩu</label>
          <input id="register-password" type="password" autoComplete="new-password" minLength={6}
            value={password} onChange={(event) => setPassword(event.target.value)} required />
          <label htmlFor="register-confirmation">Nhập lại mật khẩu</label>
          <input id="register-confirmation" type="password" autoComplete="new-password"
            value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
          <button type="submit" className="button-dark login-submit" disabled={loading}>
            {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </button>
        </form>
        <p className="mt-3">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
      </div></div>
    </div>
  );
}

export default Register;
