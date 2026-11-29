import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { queryClient } from '@/query/queryClient';
import { fetchDeployments } from '@/hooks/useDeployments';
import { notificationService } from '@/services/notifications';
import { storage } from '@/storage/storage';

const IN_PROGRESS = new Set(['queued', 'building', 'initiating']);
const SUCCESS_STATUSES = new Set(['ready', 'succeeded']);
const FAILURE_STATUSES = new Set(['error', 'failed']);

export function useDeploymentWatcher(enabled) {
  const prevStatusesRef = useRef({});
  const appStateRef = useRef(AppState.currentState);
  const timerRef = useRef(null);

  const runCycle = useCallback(async () => {
    try {
      const deployments = await queryClient.fetchQuery({
        queryKey: ['deployments', 'all'],
        queryFn: () => fetchDeployments(),
        staleTime: 0,
      });

      if (!Array.isArray(deployments)) return;

      const settings = await storage.getSettings();
      const notifiedKeys = new Set(await storage.getNotifiedKeys());

      for (const dep of deployments) {
        if (!dep?.id || !dep?.status) continue;
        const prev = prevStatusesRef.current[dep.id];
        const next = dep.status;
        prevStatusesRef.current[dep.id] = next;

        if (!prev || !IN_PROGRESS.has(prev)) continue;

        const isSuccess = SUCCESS_STATUSES.has(next);
        const isFailure = FAILURE_STATUSES.has(next);
        if (!isSuccess && !isFailure) continue;

        if (!settings.pushEnabled) continue;
        if (isFailure && !settings.buildFailures) continue;

        const dedupeKey = `${dep.id}:${next}`;
        if (notifiedKeys.has(dedupeKey)) continue;

        await storage.addNotifiedKey(dedupeKey);
        notifiedKeys.add(dedupeKey);

        const projectName = dep.projectName || dep.project?.name || 'Project';
        const branch = dep.branch || 'main';

        await notificationService.sendLocalNotification({
          title: isSuccess ? 'Deployment succeeded' : 'Deployment failed',
          body: `${projectName} (${branch})`,
          data: {
            path: `/deployments/${dep.id}`,
            deploymentId: dep.id,
          },
        });
      }
    } catch {
      // Skip cycle quietly on network/storage error
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    const startPolling = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        if (appStateRef.current === 'active') {
          runCycle();
        }
      }, 15000);
    };

    if (appStateRef.current === 'active') {
      runCycle();
      startPolling();
    }

    const sub = AppState.addEventListener('change', (nextState) => {
      const wasBackground = appStateRef.current.match(/inactive|background/);
      appStateRef.current = nextState;

      if (nextState === 'active') {
        if (wasBackground) {
          runCycle();
        }
        startPolling();
      } else if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    });

    return () => {
      sub.remove();
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [enabled, runCycle]);
}

export default useDeploymentWatcher;
