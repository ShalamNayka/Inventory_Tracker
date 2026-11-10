'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export default function PaginationControls({ page, totalPages, previousHref, nextHref, pageHrefs }: { page: number; totalPages: number; previousHref: string; nextHref: string; pageHrefs: string[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const navigate = (href: string) => startTransition(() => router.push(href));
  return <nav className="pagination-controls" aria-label="Product pages" aria-busy={isPending}><button type="button" className="pagination-button" disabled={page === 1 || isPending} onClick={() => navigate(previousHref)}>Previous</button><div className="pagination-numbers">{pageHrefs.map((href, index) => { const number = index + 1; return <button type="button" className={`pagination-button pagination-number${number === page ? ' pagination-number--active' : ''}`} aria-current={number === page ? 'page' : undefined} disabled={isPending} key={href} onClick={() => navigate(href)}>{number}</button>; })}</div><button type="button" className="pagination-button" disabled={page === totalPages || isPending} onClick={() => navigate(nextHref)}>Next</button></nav>;
}
