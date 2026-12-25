// Nút đăng xuất dùng chung cho các vị trí trên giao diện.
function LogoutButton({ onClick, className = '' }) {
  return (
    <button type="button" className={`logout-button ${className}`.trim()} onClick={onClick}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 4H5v16h5M13 8l4 4-4 4M8 12h9" />
      </svg>
      <span>Đăng xuất</span>
    </button>
  );
}

export default LogoutButton;
