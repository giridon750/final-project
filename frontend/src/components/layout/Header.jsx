import { useState } from 'react';
import { useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { pageTitles } from '../../config/navigation.js';
import { ThemeControl } from './ThemeControl.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Alert } from '../ui/Alert.jsx';
export function Header({ onMenu }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function handleLogout() {
    setBusy(true);
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return <div className="header-wrap">
    <header className="header">
      <div className="header-location">
        <button
          className="icon-button mobile-only"
          onClick={onMenu}
          aria-label="Open navigation">
          <Icon name="menu" />
        </button>
        <span className="muted breadcrumb-root">Smart School Connect <span className="breadcrumb-slash">/</span></span>
        <strong>
          {pageTitles[pathname] || 'Page'}
        </strong>
      </div>
      <div className="header-actions">
        <ThemeControl />
        <span className="header-divider" />
        <span className="avatar" title={user.name}>
          {Array.from(user.name)[0]?.toUpperCase()}
        </span>
        <button
          className="icon-button"
          onClick={handleLogout}
          disabled={busy}
          aria-label="Sign out"
          title="Sign out">
          <Icon name="logout" />
        </button>
      </div>
    </header>
    {error && <div className="header-alert">
      <Alert>
        {error}
      </Alert>
    </div>}
  </div>;
}
