'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error('Global error boundary triggered', error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <section className="container" style={{ padding: '6rem 0' }}>
          <h1>PONTEMESTO hit a bump</h1>
          <p style={{ maxWidth: '520px', lineHeight: 1.6 }}>
            We couldn&apos;t render this page. Retry or return later while we
            investigate.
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
            Try Again
          </button>
        </section>
      </body>
    </html>
  );
}

