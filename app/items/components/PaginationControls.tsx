'use client';

import { useRouter } from 'next/navigation';

export default function PaginationControls({ page, totalPages, previousHref, nextHref, pageHrefs }: { page: number; totalPages: number; previousHref: string; nextHref: string; pageHrefs: string[] }) {
  const router = useRouter();
  return <nav className="pagination-controls" aria-label="Product pages"><button type="button" className="pagination-button" disabled={page === 1} onClick={() => router.push(previousHref)}>Previous</button><div className="pagination-numbers">{pageHrefs.map((href, index) => { const number = index + 1; return <button type="button" className={`pagination-button pagination-number${number === page ? ' pagination-number--active' : ''}`} aria-current={number === page ? 'page' : undefined} key={href} onClick={() => router.push(href)}>{number}</button>; })}</div><button type="button" className="pagination-button" disabled={page === totalPages} onClick={() => router.push(nextHref)}>Next</button></nav>;
}
