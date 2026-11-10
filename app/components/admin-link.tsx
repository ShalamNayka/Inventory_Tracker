/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function AdminLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => { try { setIsAdmin((JSON.parse(window.localStorage.getItem('inv_tracker_auth') ?? 'null') as { role?: string } | null)?.role === 'admin'); } catch { setIsAdmin(false); } }, []);
  return isAdmin ? <Link href={href} className={className}>{children}</Link> : null;
}
