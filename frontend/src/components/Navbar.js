import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">⬡</span>
        <span>EmpAI</span>
      </Link>
      {user && (
        <>
          <div className="navbar-links">
            {[
              { to: '/', label: 'Dashboard' },
              { to: '/employees', label: 'Employees' },
              { to: '/ai', label: '✦ AI Insights' },
            ].map(({ to, label }) => (
              <Link key={to} to={to} className={`nav-link ${pathname === to ? 'active' : ''}`}>
                {label}
              </Link>
            ))}
          </div>
          <div className="navbar-user">
            <span className="user-badge">{user.name?.charAt(0).toUpperCase()}</span>
            <span className="user-name">{user.name}</span>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        </>
      )}
    </nav>
  );
}
