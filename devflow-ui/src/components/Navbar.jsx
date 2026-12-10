import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { useDarkMode } from '../hooks/useDarkMode';
import { VerbWordmark } from './CartoonElements';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDark, setIsDark] = useDarkMode();

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'VB';

  return (
    <nav className="h-16 bg-[var(--surface)] border-b-[1.5px] border-[var(--border)] flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-5">
        <Link to="/projects" className="flex items-center gap-2.5 group">
          <VerbWordmark />
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#E2F474] text-[#121213]">
            Studio
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-[var(--border)]">
          <Link
            to="/projects"
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              location.pathname.startsWith('/projects')
                ? 'bg-[#5B5CE6] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            Projects
          </Link>
          <Link
            to="/"
            className="px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
          >
            Showcase
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          onClick={() => setIsDark(prev => !prev)}
          className="w-9 h-9 rounded-full border-[1.5px] border-[var(--border)] hover:border-[#5B5CE6] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
          title={isDark ? 'Switch to Cream Light Mode' : 'Switch to Charcoal Dark Mode'}
          aria-label="Toggle theme"
        >
          {isDark ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0zM7.05 18.36l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z" />
            </svg>
          )}
        </button>

        {user?.email && (
          <span className="text-xs font-mono text-[var(--text-secondary)] hidden md:block">
            {user.email}
          </span>
        )}

        <div className="w-8 h-8 bg-[#5B5CE6] rounded-full flex items-center justify-center text-white text-xs font-bold">
          {initials}
        </div>

        <button
          onClick={handleLogout}
          className="text-xs font-semibold text-[var(--text)] border-[1.5px] border-[#F49AC1] hover:bg-[#F49AC1] hover:text-[#121213] transition-colors px-3.5 py-1.5 rounded-full"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
