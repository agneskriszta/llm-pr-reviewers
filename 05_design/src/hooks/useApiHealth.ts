import { useEffect, useState } from 'react';

export type ApiHealth = 'unknown' | 'up' | 'down';

export function useApiHealth(baseUrl: string, intervalMs = 10000) {
  const [status, setStatus] = useState<ApiHealth>('unknown');
  const [lastChecked, setLastChecked] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const res = await fetch(`${baseUrl}/`, { method: 'GET' });
        if (!cancelled) {
          setStatus(res.ok ? 'up' : 'down');
          setLastChecked(Date.now());
        }
      } catch {
        if (!cancelled) {
          setStatus('down');
          setLastChecked(Date.now());
        }
      }
    }
    check();
    const id = setInterval(check, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [baseUrl, intervalMs]);

  return { status, lastChecked };
}
