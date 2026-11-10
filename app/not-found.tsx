import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="state-card">
      <span className="empty-icon" aria-hidden="true">
        🔎
      </span>
      <h1>Product not found</h1>
      <p>The product may have been removed or its URL may be incorrect.</p>
      <Link className="button button-primary" href="/items">
        Back to inventory
      </Link>
    </section>
  );
}
