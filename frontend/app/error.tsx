'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error('Application error boundary triggered', error);
  }, [error]);

  return (
    <section className="container" style={{ padding: '6rem 0' }}>
      <h1>Something went wrong</h1>
      <p style={{ maxWidth: '520px', lineHeight: 1.6 }}>
        An unexpected error prevented the page from loading. Try again, and if
        the problem keeps happening please contact PONTEMESTO support.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        style={{
          marginTop: '1.5rem',
          padding: '0.75rem 1.5rem',
          borderRadius: '9999px',
          border: 'none',
          backgroundColor: 'var(--pontemesto-primary)',
          color: '#fff',
          cursor: 'pointer',
        }}
      >
        Retry
      </button>
    </section>
  );
}

