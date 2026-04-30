import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import Avatar from './Avatar';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/projects': 'Projects',
  '/tasks': 'My Tasks',
  '/team': 'Team Members',
};

const Navbar = ({ onMenuClick }) => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();

  const title =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/projects/') ? 'Project Details' : 'TaskFlow');

  return (
    <header className="h-16 bg-surface-950/80 backdrop-blur-sm border-b border-surface-800 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="btn-ghost p-2 rounded-lg lg:hidden"
          aria-label="Toggle menu"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h2 className="text-lg font-semibold text-surface-100">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Role badge */}
        <span
          className={`hidden sm:inline-flex badge text-xs ${
            user?.role === 'Admin'
              ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
              : 'bg-surface-800 text-surface-400 border border-surface-700'
          }`}
        >
          {user?.role}
        </span>

        {/* User info */}
        <div className="flex items-center gap-2.5">
          <Avatar name={user?.name} size="sm" />
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-surface-200">{user?.name}</p>
            <p className="text-xs text-surface-500">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
