import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { Brand } from '../components/layout/Brand.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { homeworkApi } from '../services/homeworkApi.js';

const links = [
  { id: 'student-overview', label: 'Overview', icon: 'grid' },
  { id: 'student-homework', label: 'My homework', icon: 'book' },
  { id: 'student-progress', label: 'My progress', icon: 'check' }
];

export function StudentWorkspaceLayout() {
  const navigate = useNavigate(); const [busy, setBusy] = useState(false); const [collapsed, setCollapsed] = useState(false); const [mobileOpen, setMobileOpen] = useState(false); const [active, setActive] = useState('student-overview');
  async function exitWorkspace() { setBusy(true); try { await homeworkApi.closeWorkspace(); } finally { navigate('/parent-dashboard', { replace: true }); setBusy(false); } }
  function selectLink(id) { setActive(id); setMobileOpen(false); }
  return <div className={`student-shell ${collapsed ? 'student-shell--collapsed' : ''} ${mobileOpen ? 'student-shell--mobile-open' : ''}`}>
    <header className="student-shell__header"><div className="student-shell__header-brand"><Brand /><button className="student-sidebar-toggle student-sidebar-toggle--desktop" type="button" onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? 'Expand Student navigation' : 'Collapse Student navigation'} aria-expanded={!collapsed} title={collapsed ? 'Expand navigation' : 'Collapse navigation'}><Icon name="chevron" className={collapsed ? '' : 'rotate'} size={17} /></button></div><div className="student-shell__header-actions"><button className="student-sidebar-toggle student-sidebar-toggle--mobile" type="button" onClick={() => setMobileOpen(true)} aria-label="Open Student navigation"><Icon name="menu" size={19} /></button><span className="student-shell__label"><Icon name="lock" size={14} />Private workspace</span><Button variant="secondary" onClick={exitWorkspace} busy={busy}><Icon name="logout" size={15} />Exit workspace</Button></div></header>
    <div className="student-shell__body"><aside className="student-shell__nav" aria-label="Student navigation"><div className="student-shell__nav-heading"><span>MY SPACE</span><button className="student-sidebar-close" type="button" onClick={() => setMobileOpen(false)} aria-label="Close Student navigation"><Icon name="close" size={17} /></button></div>{links.map(link => <a className={`student-shell__nav-link ${active === link.id ? 'is-active' : ''}`} href={`#${link.id}`} key={link.id} onClick={() => selectLink(link.id)} title={collapsed ? link.label : undefined} aria-current={active === link.id ? 'page' : undefined}><span className="student-shell__nav-icon"><Icon name={link.icon} size={18} /></span><span className="student-shell__nav-label">{link.label}</span></a>)}</aside><button className="student-shell__backdrop" type="button" aria-label="Close Student navigation" onClick={() => setMobileOpen(false)} /><main className="student-shell__main"><Outlet /></main></div>
  </div>;
}
