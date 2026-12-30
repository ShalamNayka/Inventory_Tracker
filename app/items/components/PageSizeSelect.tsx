'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

type PageSizeSelectProps = {
  pageSize: number;
  options: number[];
  hrefs: Record<number, string>;
};

export default function PageSizeSelect({ pageSize, options, hrefs }: PageSizeSelectProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="page-size-select">
      <span>Items per page</span>
      <select
        aria-label="Items per page"
        value={pageSize}
        disabled={isPending}
        onChange={(event) => {
          const nextPageSize = Number(event.target.value);
          startTransition(() => router.push(hrefs[nextPageSize]));
        }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
