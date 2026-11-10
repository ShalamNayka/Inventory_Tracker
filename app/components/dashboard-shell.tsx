/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import NotificationCenter from './notification-center-integrated';

type Role = 'admin' | 'viewer';
type User = { username: string; role: Role };

const links = [
  { href: '/', icon: '📊', label: 'Overview' },
  { href: '/items', icon: '📦', label: 'Inventory' },
  { href: '/stock-history', icon: '📋', label: 'Stock History' },
  { href: '/categories', icon: '🗂️', label: 'Categories' },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('inv_tracker_auth');
      if (stored) setUser(JSON.parse(stored) as User);
      setCollapsed(window.localStorage.getItem('inv_tracker_sidebar_collapsed') === 'true');
    } catch {
      setUser(null);
    }
    setReady(true);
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
  const logout = () => {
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
          {links.map((link) => <Link key={link.href} href={link.href} className={`nav-link${pathname === link.href ? ' active' : ''}`} title={collapsed ? link.label : undefined}><span className="nav-icon">{link.icon}</span>{!collapsed && <span className="nav-label">{link.label}</span>}</Link>)}
          {user.role === 'admin' && <Link href="/items/new" className="nav-link"><span className="nav-icon">＋</span>{!collapsed && <span className="nav-label">Add Product</span>}</Link>}
        </nav>
        <div className="sidebar-footer">{collapsed ? <span className="footer-mini-badge">{user.role === 'admin' ? '🔑' : '👁️'}</span> : <><div className="footer-role">{user.username}</div><div className="footer-sub">{user.role === 'admin' ? 'Administrator' : 'Read-only viewer'}</div></>}</div>
      </aside>
      <main className="main-content">
        <header className="header"><div className="header-left"><button className="header-menu-btn" type="button" onClick={toggleSidebar} aria-label="Toggle navigation menu">☰</button><span className="header-title">Inventory Operations</span></div><div className="header-right"><NotificationCenter isAdmin={user.role === 'admin'} /><span className={`badge badge-${user.role === 'admin' ? 'admin' : 'viewer'} header-role-badge`}>{user.role === 'admin' ? '🔑 Admin' : '👁️ Viewer'}</span><button className="btn-secondary btn-sm logout-btn" type="button" onClick={logout}>Sign out</button></div></header>
        {children}
      </main>
    </div>
  );
}
