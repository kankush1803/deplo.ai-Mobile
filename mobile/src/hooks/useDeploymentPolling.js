import { useEffect, useRef } from 'react';

export function useDeploymentPolling(enabled, callback, intervalMs = 5000) {
  const timer = useRef(null);
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!enabled) {
      if (timer.current) clearTimeout(timer.current);
      return;
    }
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      callbackRef.current?.();
      timer.current = setTimeout(tick, intervalMs);
    };
    timer.current = setTimeout(tick, intervalMs);
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [enabled, intervalMs]);
}
