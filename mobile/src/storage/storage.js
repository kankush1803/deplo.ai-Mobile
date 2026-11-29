import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  recentProjects: 'deplo_recent_projects',
  dashboardPrefs: 'deplo_dashboard_prefs',
  incidentDrafts: 'deplo_incident_drafts',
  settings: 'deplo_settings',
  notifiedKeys: 'deplo_notified_keys',
};

const DEFAULT_SETTINGS = {
  pushEnabled: true,
  outageAlerts: true,
  buildFailures: true,
};

export const storage = {
  async get(key, fallback) {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  async set(key, value) {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async remove(key) {
    await AsyncStorage.removeItem(key);
  },

  async getRecentProjects() {
    return this.get(KEYS.recentProjects, []);
  },
  async addRecentProject(projectId) {
    const current = await this.getRecentProjects();
    const updated = [projectId, ...current.filter((id) => id !== projectId)].slice(0, 10);
    await this.set(KEYS.recentProjects, updated);
  },
  async getDashboardPrefs() {
    return this.get(KEYS.dashboardPrefs, { refreshInterval: 30 });
  },
  async saveDashboardPrefs(prefs) {
    await this.set(KEYS.dashboardPrefs, prefs);
  },
  async getIncidentDrafts() {
    return this.get(KEYS.incidentDrafts, []);
  },
  async saveIncidentDraft(draft) {
    const current = await this.getIncidentDrafts();
    const updated = [...current.filter((d) => d.id !== draft.id), draft];
    await this.set(KEYS.incidentDrafts, updated);
  },
  async removeIncidentDraft(id) {
    const current = await this.getIncidentDrafts();
    await this.set(KEYS.incidentDrafts, current.filter((d) => d.id !== id));
  },
  async getSettings() {
    const saved = await this.get(KEYS.settings, {});
    return { ...DEFAULT_SETTINGS, ...(saved || {}) };
  },
  async saveSettings(partial) {
    const current = await this.getSettings();
    const merged = { ...current, ...partial };
    await this.set(KEYS.settings, merged);
    return merged;
  },
  async getNotifiedKeys() {
    return this.get(KEYS.notifiedKeys, []);
  },
  async addNotifiedKey(key) {
    const current = await this.getNotifiedKeys();
    const updated = [...current.filter((k) => k !== key), key].slice(-50);
    await this.set(KEYS.notifiedKeys, updated);
  },
};
