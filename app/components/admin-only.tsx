/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState } from 'react';

export default function AdminOnly({ children, fallback = null }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    try { setIsAdmin((JSON.parse(window.localStorage.getItem('inv_tracker_auth') ?? 'null') as { role?: string } | null)?.role === 'admin'); } catch { setIsAdmin(false); }
  }, []);
  return isAdmin ? <>{children}</> : <>{fallback}</>;
}
