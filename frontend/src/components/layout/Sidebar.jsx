import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router';
import { getNavigation } from '../../config/navigation.js';
import { useAuth } from '../../hooks/useAuth.js';
import { Brand } from './Brand.jsx';
import { Icon } from '../ui/Icon.jsx';
export function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const dialog = useRef(null);
  useEffect(() => {
    if (mobileOpen) dialog.current?.showModal(); else dialog.current?.close();
  }, [mobileOpen]);
  function links(compact = false) {
    const navigation = getNavigation(user?.role);
    const mainNavigation = navigation.filter(item => item.section !== 'account');
    const accountNavigation = navigation.filter(item => item.section === 'account');
    const renderItem = item => <NavLink
        key={item.path}
        to={item.path}
        onClick={onClose}
        title={compact ? item.label : undefined}
        className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}>
        <Icon name={item.icon} />
        <span className={compact ? 'sr-only' : ''}>
          {item.label}
        </span>
      </NavLink>;
    return <>
      <nav aria-label="Main navigation" className="sidebar-nav">{mainNavigation.map(renderItem)}</nav>
      {accountNavigation.length > 0 && <>
        {!compact && <p className="nav-caption sidebar-account-caption">ACCOUNT</p>}
        <nav aria-label="Account navigation" className="sidebar-nav">{accountNavigation.map(renderItem)}
          <button className="nav-item nav-item--button" type="button" onClick={async () => { setLoggingOut(true); try { await logout(); } finally { setLoggingOut(false); onClose?.(); } }} disabled={loggingOut} title={compact ? 'Logout' : undefined}>
            <Icon name="logout" /><span className={compact ? 'sr-only' : ''}>{loggingOut ? 'Logging out…' : 'Logout'}</span>
          </button>
        </nav>
      </>}
    </>;
  }
  return <>
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
      <div className="sidebar-brand">
        <Brand compact={collapsed} />
      </div>
      {!collapsed && <p className="nav-caption">WORKSPACE</p>}
      {links(collapsed)}
      <div className="sidebar-bottom">
        {!collapsed && <div className="sidebar-note">
          <strong>Learning, connected.</strong>
          <p>One calm place for schoolwork, progress, and feedback.</p>
        </div>}
        <button
          className="collapse-button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}>
          <Icon name="chevron" className={!collapsed ? 'rotate' : ''} />
          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
    <dialog
      ref={dialog}
      className="mobile-drawer"
      aria-label="Navigation"
      onCancel={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}>
      <div className="mobile-drawer-content">
        <div className="drawer-heading">
          <Brand />
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close navigation">
            <Icon name="close" />
          </button>
        </div>
        {links()}
      </div>
    </dialog>
  </>;
}
