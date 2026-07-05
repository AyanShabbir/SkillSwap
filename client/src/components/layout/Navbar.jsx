import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <header style={{ borderBottom: '1px solid #ebebeb', background: '#fff', position: 'sticky', top: 0, zIndex: 40 }}>
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '0 32px', height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        <Link to="/" style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: 20, color: '#0A0A0A', textDecoration: 'none', letterSpacing: '-0.01em' }}>
          SkillSwap
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {['discover', ...(isAuthenticated ? ['post a skill', 'exchanges'] : [])].map((item) => {
            const to = item === 'post a skill' ? '/post' : `/${item.replace(' ', '-')}`;
            return (
              <NavLink key={item} to={to} style={({ isActive }) => ({
                fontFamily:    'Inter, sans-serif',
                fontSize:      13,
                color:         isActive ? '#0A0A0A' : '#999',
                textDecoration: 'none',
                fontWeight:    isActive ? 500 : 400,
                transition:    'color 0.15s',
              })}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </NavLink>
            );
          })}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {isAuthenticated ? (
            <>
              <Link to={`/profile/${user?.id}`} style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#555', textDecoration: 'none' }}>
                {user?.displayName || user?.display_name}
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#bbb', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#888', textDecoration: 'none' }}>
                Sign in
              </Link>
              <Link to="/register" style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 500, color: '#fff', background: '#0A0A0A', padding: '8px 18px', textDecoration: 'none' }}>
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}