import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Compass,
  Heart,
  User,
  BarChart2,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Logo from '../common/Logo';
import { getInitials } from '../../utils/formatters';
import './Sidebar.css';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Map, label: 'My Trips', path: '/trips' },
  { icon: Compass, label: 'Discover', path: '/discover' },
  { icon: Heart, label: 'Favorites', path: '/favorites' },
  { icon: User, label: 'Profile', path: '/profile' },
];

export default function Sidebar({ isOpen, onToggle }) {
  const { user, logout } = useAuth();

  // Check admin flag from JWT payload (stored in user context)
  const isAdmin = user?.isAdmin || false;

  const handleLogout = async () => {
    try { await logout(); } catch (err) { console.error('Logout failed:', err); }
  };

  const allItems = isAdmin
    ? [...navItems, { icon: BarChart2, label: 'Admin', path: '/admin' }]
    : navItems;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar__overlay" onClick={onToggle} />}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__top">
          <Logo size="sm" />
        </div>

        <nav className="sidebar__nav">
          {allItems.map(({ icon: Icon, label, path }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
              onClick={onToggle}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__bottom">
          <div className="sidebar__user">
            <div className="sidebar__avatar">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} />
              ) : (
                <span>{getInitials(user?.displayName)}</span>
              )}
            </div>
            <div className="sidebar__user-info">
              <span className="sidebar__user-name">{user?.displayName || 'Traveler'}</span>
              <span className="sidebar__user-email">{user?.email}</span>
            </div>
          </div>
          <button className="sidebar__logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile bottom navigation */}
      <nav className="mobile-nav">
        {allItems.slice(0, 5).map(({ icon: Icon, label, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`
            }
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
