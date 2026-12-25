// Biểu mẫu đăng nhập và điều hướng sau khi đăng nhập thành công.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration"><h1>Good to see<br/><em>you again.</em></h1><p>Khám phá thư viện cá nhân ProductHub.</p></div>
      <div className="login-panel"><div className="login-panel-inner">
        <h2>Đăng nhập</h2>
        <p className="login-subtitle">Đăng nhập để lưu sản phẩm và viết bình luận.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="login-password">Mật khẩu</label>
          <input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button type="submit" className="button-dark login-submit" disabled={loading}>
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'} <span>↗</span>
          </button>
        </form>
        <p className="mt-3">Chưa có tài khoản? <Link to="/register">Đăng ký</Link></p>
        <Link to="/" className="login-back">← Trở về ProductHub</Link>
      </div></div>
    </div>
  );
}

export default Login;
