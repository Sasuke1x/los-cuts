'use client';
import { useEffect, useState } from 'react';
import type { Work } from '../content/gallery-types';
export function useGalleryWork(initialWork: Work[]) {
  const [work, setWork] = useState(initialWork);
  useEffect(() => {
    let controller: AbortController | undefined;
    let disposed = false;
    function refresh() {
      if (document.visibilityState === 'hidden') return;
      controller?.abort();
      controller = new AbortController();
      fetch('/api/gallery', { cache: 'no-store', signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!disposed && Array.isArray(d?.items)) setWork(d.items);
        })
        .catch(() => {});
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      disposed = true;
      controller?.abort();
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return work;
}
