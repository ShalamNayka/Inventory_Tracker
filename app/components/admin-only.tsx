/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState } from 'react';

export default function AdminOnly({ children, fallback = null }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    fetch('/api/auth/session').then((response) => response.json()).then((session: { role?: string } | null) => { if (active) setIsAdmin(session?.role === 'admin'); }).catch(() => { if (active) setIsAdmin(false); });
    return () => { active = false; };
  }, []);
  return isAdmin ? <>{children}</> : <>{fallback}</>;
}
