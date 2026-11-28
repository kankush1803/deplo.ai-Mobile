import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';
import {
  SplashScreen,
  LoginScreen,
  SignupScreen,
  DashboardScreen,
  ProjectsScreen,
  ProjectDetailsScreen,
  DeploymentHistoryScreen,
  DeploymentDetailsScreen,
  LogsScreen,
  MonitoringScreen,
  AlertsScreen,
  SettingsScreen,
  IncidentCreationScreen,
  IncidentDetailsScreen,
} from '../screens';
import { navigationRef } from './navigationRef';

const RootStack = createNativeStackNavigator();
const ProjectStackNav = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const IncidentStackNav = createNativeStackNavigator();

const ProjectStack = () => (
  <ProjectStackNav.Navigator screenOptions={{ headerShown: false }}>
    <ProjectStackNav.Screen name="Projects" component={ProjectsScreen} />
    <ProjectStackNav.Screen name="ProjectDetails" component={ProjectDetailsScreen} />
    <ProjectStackNav.Screen name="DeploymentHistory" component={DeploymentHistoryScreen} />
    <ProjectStackNav.Screen name="DeploymentDetails" component={DeploymentDetailsScreen} />
    <ProjectStackNav.Screen name="Logs" component={LogsScreen} />
  </ProjectStackNav.Navigator>
);

const IncidentStack = () => (
  <IncidentStackNav.Navigator screenOptions={{ headerShown: false }}>
    <IncidentStackNav.Screen name="IncidentCreation" component={IncidentCreationScreen} />
    <IncidentStackNav.Screen name="IncidentDetails" component={IncidentDetailsScreen} />
  </IncidentStackNav.Navigator>
);

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#64748b',
        headerShown: false,
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Projects" component={ProjectStack} />
      <Tab.Screen name="Incidents" component={IncidentStack} />
      <Tab.Screen name="Monitoring" component={MonitoringScreen} />
      <Tab.Screen name="Alerts" component={AlertsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Splash" component={SplashScreen} />
        <RootStack.Screen name="Login" component={LoginScreen} />
        <RootStack.Screen name="Signup" component={SignupScreen} />
        <RootStack.Screen name="App" component={AppTabs} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
