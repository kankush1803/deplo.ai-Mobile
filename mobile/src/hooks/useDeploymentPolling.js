import { useEffect, useRef } from 'react';

export function useDeploymentPolling(enabled, callback, intervalMs = 5000) {
  const timer = useRef(null);

  useEffect(() => {
    if (!enabled) {
      if (timer.current) clearTimeout(timer.current);
      return;
    }
    const tick = () => {
      callback();
      timer.current = setTimeout(tick, intervalMs);
    };
    timer.current = setTimeout(tick, intervalMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [enabled, callback, intervalMs]);
}
