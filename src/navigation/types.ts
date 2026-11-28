export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  App: undefined;
  Login: undefined;
  Signup: undefined;
};

export type AppTabParamList = {
  Dashboard: undefined;
  Projects: undefined;
  DeploymentHistory: undefined;
  Monitoring: undefined;
  Alerts: undefined;
  Settings: undefined;
};

export type ProjectStackParamList = {
  Projects: undefined;
  ProjectDetails: { projectId: string };
  DeploymentDetails: { deploymentId: string };
  Logs: { deploymentId: string };
};

export type IncidentStackParamList = {
  IncidentCreation: undefined;
  IncidentDetails: { incidentId: string };
};
