'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="section"><h1 className="page-title">This page is unavailable</h1>
    <p className="lede">Try loading it again, or open a conversation lesson while the service reconnects.</p>
    <div className="actions"><button className="button primary" onClick={reset}>Try again</button><Link className="button" href="/course">Browse lessons</Link></div>
  </section>;
}
