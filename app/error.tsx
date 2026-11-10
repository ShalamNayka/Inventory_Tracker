'use client';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  void error;
  return (
    <section className="state-card error-state" role="alert">
      <h1>Inventory could not be loaded</h1>
      <p>Something went wrong while loading this page. Your data was not changed.</p>
      <button className="button button-primary" type="button" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
