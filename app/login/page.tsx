'use client';

import { useState } from 'react';

type Role = 'admin' | 'viewer';

export default function LoginPage() {
  const [role, setRole] = useState<Role>('admin');
  const [username, setUsername] = useState('admin@inventory.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const selectRole = (nextRole: Role) => { setRole(nextRole); setUsername(nextRole === 'admin' ? 'admin@inventory.com' : 'viewer@inventory.com'); setError(''); };
  const [pending, setPending] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 4 || username.trim().length === 0) { setError('Enter a username and a password with at least 4 characters.'); return; }
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password, role }) });
      const result = await response.json() as { message?: string };
      if (!response.ok) { setError(result.message ?? 'Unable to sign in.'); return; }
      window.localStorage.setItem('inv_tracker_auth', JSON.stringify({ username: username.trim(), role }));
      window.location.assign('/');
    } catch { setError('Unable to sign in. Please try again.'); }
    finally { setPending(false); }
  };
  return <div className="login-page-container"><div className="login-card"><div className="login-header"><span className="login-logo-icon">📦</span><h1>InvTracker Login</h1><p>Choose your access level to continue</p></div><div className="login-role-tabs"><button type="button" className={`login-role-tab ${role === 'admin' ? 'active-admin' : ''}`} onClick={() => selectRole('admin')}><span className="tab-icon">🔑</span><div><strong>Admin Portal</strong><small>Full inventory control</small></div></button><button type="button" className={`login-role-tab ${role === 'viewer' ? 'active-viewer' : ''}`} onClick={() => selectRole('viewer')}><span className="tab-icon">👁️</span><div><strong>Viewer Portal</strong><small>Read-only access</small></div></button></div>{error && <div className="alert alert-error" role="alert">{error}</div>}<form className="login-form" onSubmit={submit}><label className="form-group">Username / email<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" /></label><label className="form-group">Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" /></label><div className="login-permissions-preview"><span className="permissions-label">Included permissions</span><ul className="permissions-list"><li>✓ Browse products and stock history</li><li>{role === 'admin' ? '✓ Create products and adjust stock' : '✕ Read-only: changes are disabled'}</li><li>✓ Low-stock alerts and category analytics</li></ul></div><button className={`btn-primary login-submit-btn ${role === 'admin' ? 'btn-admin' : 'btn-viewer'}`} type="submit" disabled={pending}>{pending ? 'Signing in…' : `Sign in as ${role === 'admin' ? 'Admin' : 'Viewer'}`}</button></form></div></div>;
}
