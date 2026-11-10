/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import NotificationCenter from './notification-center-integrated';
import { useLanguage } from './language-context';

type Role = 'admin' | 'viewer';
type User = { username: string; role: Role };

const links = [
  { href: '/', icon: '📊', label: 'overview' },
  { href: '/items', icon: '📦', label: 'inventory' },
  { href: '/stock-history', icon: '📋', label: 'stockHistory' },
  { href: '/categories', icon: '🗂️', label: 'categories' },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let active = true;
    setCollapsed(window.localStorage.getItem('inv_tracker_sidebar_collapsed') === 'true');
    fetch('/api/auth/session').then((response) => response.json()).then((session: User | null) => { if (active) setUser(session); }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready && pathname !== '/login' && !user) router.replace('/login');
  }, [pathname, ready, router, user]);

  if (pathname === '/login') return <>{children}</>;
  if (!ready || !user) return <div className="loading-state"><div className="spinner" /><p>Checking your session…</p></div>;

  const toggleSidebar = () => setCollapsed((value) => {
    const next = !value;
    window.localStorage.setItem('inv_tracker_sidebar_collapsed', String(next));
    return next;
  });
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    window.localStorage.removeItem('inv_tracker_auth');
    setUser(null);
    router.replace('/login');
  };

  return (
    <div className={`app-shell ${collapsed ? 'app-shell--collapsed' : 'app-shell--expanded'}`}>
      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : 'sidebar--expanded'}`}>
        <div className="sidebar-logo"><div className="logo-main"><span className="logo-icon">📦</span>{!collapsed && <div className="logo-text"><h2>InvTracker</h2><p>Inventory Management</p></div>}</div></div>
        <button className="sidebar-collapse-toggle" type="button" onClick={toggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? '›' : '‹'}</button>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href} className={`nav-link${pathname === link.href ? ' active' : ''}`} title={collapsed ? t(link.label) : undefined}><span className="nav-icon">{link.icon}</span>{!collapsed && <span className="nav-label">{t(link.label)}</span>}</Link>)}
        </nav>
        <div className="sidebar-footer">{collapsed ? <span className="footer-mini-badge">{user.role === 'admin' ? '🔑' : '👁️'}</span> : <><div className="footer-role">{user.username}</div><div className="footer-sub">{user.role === 'admin' ? 'Administrator' : 'Read-only viewer'}</div></>}</div>
      </aside>
      <main className="main-content">
        <header className="header"><div className="header-left"><button className="header-menu-btn" type="button" onClick={toggleSidebar} aria-label="Toggle navigation menu">☰</button><span className="header-title">{t('operations')}</span></div><div className="header-right"><NotificationCenter isAdmin={user.role === 'admin'} /><span className={`badge badge-${user.role === 'admin' ? 'admin' : 'viewer'} header-role-badge`}>{user.role === 'admin' ? '🔑 Admin' : '👁️ Viewer'}</span><button className="btn-secondary btn-sm logout-btn" type="button" onClick={logout}>{t('signOut')}</button></div></header>
        {children}
      </main>
    </div>
  );
}
