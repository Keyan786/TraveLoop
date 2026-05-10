import { Search, Bell, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getGreeting, getInitials } from '../../utils/formatters';
import './WelcomeHeader.css';

export default function WelcomeHeader({ onMenuToggle }) {
  const { user } = useAuth();

  return (
    <header className="welcome-header">
      <div className="welcome-header__left">
        <button className="welcome-header__menu-btn" onClick={onMenuToggle}>
          <Menu size={24} />
        </button>
        <h1 className="welcome-header__greeting animate-fade-in-up">
          {getGreeting(user?.displayName?.split(' ')[0])}
        </h1>
      </div>

      <div className="welcome-header__right">
        <div className="welcome-header__search">
          <Search size={18} className="welcome-header__search-icon" />
          <input
            type="text"
            placeholder="Search destinations, trips..."
            className="welcome-header__search-input"
          />
        </div>
        <button className="welcome-header__notification" id="notification-bell">
          <Bell size={20} />
          <span className="welcome-header__notification-badge">2</span>
        </button>
        <div className="welcome-header__avatar">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.displayName} />
          ) : (
            <span>{getInitials(user?.displayName)}</span>
          )}
        </div>
      </div>
    </header>
  );
}
