import { create } from 'zustand';
import { mockAlerts } from '@/data/mockData';

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => set({ user, token }),
  clearAuth: () => set({ user: null, token: null }),
}));

export const useAlertsStore = create((set) => ({
  alerts: mockAlerts,
  resolveAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, status: 'resolved' } : a)),
    })),
  reopenAlert: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, status: 'open' } : a)),
    })),
}));

export const useIncidentsStore = create((set) => ({
  incidents: {},
  saveIncident: (incident) =>
    set((state) => ({
      incidents: { ...state.incidents, [incident.id]: incident },
    })),
}));

export const useAppStatusStore = create((set) => ({
  permissionRevoked: false,
  setPermissionRevoked: (permissionRevoked) => set({ permissionRevoked }),
}));

export const useNotificationBannerStore = create((set) => ({
  banner: null,
  showBanner: (banner) => set({ banner }),
  hideBanner: () => set({ banner: null }),
}));
