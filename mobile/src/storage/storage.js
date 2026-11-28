import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  recentProjects: 'deplo_recent_projects',
  dashboardPrefs: 'deplo_dashboard_prefs',
  incidentDrafts: 'deplo_incident_drafts',
  settings: 'deplo_settings',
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
    return this.get(KEYS.settings, { notifications: true });
  },
  async saveSettings(settings) {
    await this.set(KEYS.settings, settings);
  },
};
