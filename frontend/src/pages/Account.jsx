// Hiển thị thông tin tài khoản và các mục cá nhân.
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LogoutButton from '../components/auth/LogoutButton';

const sections = [
  ['favorites', 'Sản phẩm yêu thích'],
  ['history', 'Lịch sử xem'],
];

function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const section = params.get('tab') === 'library' ? 'library' : 'profile';
  const key = `producthub-profile:${user.uid}`;
  const [profile, setProfile] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return { name: saved?.name || user.displayName || user.email?.split('@')[0] || '', background: saved?.background || '' };
    } catch {
      return { name: user.displayName || '', background: '' };
    }
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const chooseBackground = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setMessage('');
    if (!file.type.startsWith('image/') || file.size > 750 * 1024) {
      setError('Vui lòng chọn ảnh có dung lượng tối đa 750 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfile((prev) => ({ ...prev, background: String(reader.result) }));
    reader.onerror = () => setError('Không thể đọc ảnh.');
    reader.readAsDataURL(file);
  };

  const save = (event) => {
    event.preventDefault();
    setError('');
    try {
      const updated = { ...profile, name: profile.name.trim() };
      if (!updated.name) { setError('Tên tài khoản không được để trống.'); return; }
      localStorage.setItem(key, JSON.stringify(updated));
      setProfile(updated);
      setMessage('Đã lưu hồ sơ trên trình duyệt này.');
    } catch {
      setError('Không thể lưu hồ sơ trên trình duyệt.');
    }
  };

  return (
    <div className="account-page">
      {/* <h1>Tài khoản</h1>
      <div className="account-banner" style={profile.background ? { backgroundImage: `url("${profile.background}")` } : undefined}>
        <div><h2>{profile.name}</h2><p>{user.email}</p></div>
      </div> */}
      <h1>Tài khoản</h1>
      <div className="account-layout">
      <nav className="section-nav" aria-label="Điều hướng tài khoản">
        {[['profile', 'Thông tin cá nhân'], ['library', 'Thư viện cá nhân']].map(([tab, title]) => (
          <button key={tab} type="button" aria-current={section === tab ? 'page' : undefined}
            onClick={() => setParams(tab === 'library' ? { tab } : {})}>{title}</button>
        ))}
      </nav>
      <div className="account-content">
      {section === 'profile' && <form className="account-form" onSubmit={save}>
        <h2>Thông tin cá nhân</h2>
        <label htmlFor="account-name">Tên tài khoản</label>
        <input id="account-name" value={profile.name} onChange={(event) => {
          setProfile((prev) => ({ ...prev, name: event.target.value })); setMessage('');
        }} required />
        <label htmlFor="account-email">Email</label>
        <input id="account-email" value={user.email || ''} readOnly />
        <label htmlFor="account-background">Ảnh nền</label>
        <input id="account-background" type="file" accept="image/*" onChange={chooseBackground} />
        {profile.background && <button type="button" onClick={() => {
          setProfile((prev) => ({ ...prev, background: '' })); setMessage('');
        }}>Dùng nền mặc định</button>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button type="submit" className="button-dark">Lưu thông tin</button>
        <button type="button" className="password-link" disabled>Đổi mật khẩu</button>
        <small>Chức năng đổi mật khẩu chưa được hỗ trợ.</small>
      </form>}
      {section === 'library' && <section className="account-sections">
        <h2>Thư viện cá nhân</h2>
        {sections.map(([mode, title]) => <Link key={mode} to={`/library/${mode}`}>{title} ↗</Link>)}
      </section>}
      </div>
      </div>
      <LogoutButton onClick={async () => { await logout(); navigate('/'); }} />
    </div>
  );
}

export default Account;
