'use client';

import { useState } from 'react';

export function ProfilePhoto({ src, fallback, alt }: { src: string; fallback: string; alt: string }) {
  const [failedSrc, setFailedSrc] = useState('');
  return <img src={failedSrc === src ? fallback : src} alt={alt} onError={() => setFailedSrc(src)}/>;
}
