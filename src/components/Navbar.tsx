import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

export function Navbar() {
  const { jwt, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Minilog
        </Link>
        <ul className="nav-links">
          <li>
            <NavLink to="/feed">피드</NavLink>
          </li>
          <li>
            <NavLink to="/users">사용자</NavLink>
          </li>
          <li>
            <NavLink to="/devices">디바이스</NavLink>
          </li>
          <li>
            <NavLink to="/tasks">태스크</NavLink>
          </li>
          <li>
            <NavLink to="/reports">리포트</NavLink>
          </li>
        </ul>
        <div className="nav-auth">
          {jwt && user ? (
            <>
              <Link to={`/users/${user.id}`} className="user-chip">
                @{user.username}
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost">
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                로그인
              </Link>
              <Link to="/signup" className="btn btn-primary">
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
