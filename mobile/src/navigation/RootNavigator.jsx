import React, { useState, useEffect } from 'react';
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
import { secureStore } from '../storage/secureStore';
import { notificationService } from '../services/notifications';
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
  const [isReady, setIsReady] = useState(false);
  const [userToken, setUserToken] = useState(null);

  useEffect(() => {
    const loadToken = async () => {
      try {
        const token = await secureStore.getToken();
        setUserToken(token);
        if (token) {
          try {
            await notificationService.registerForPushNotificationsAsync();
          } catch {
            // Notifications not supported on this platform (e.g. web)
          }
        }
      } catch {
        setUserToken(null);
      }
      setIsReady(true);
    };
    loadToken();
  }, []);

  useEffect(() => {
    let sub;
    try {
      sub = Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        if (!data) return;
        if (data.incidentId) {
          navigationRef.navigate('IncidentDetails', { incidentId: data.incidentId });
        } else if (data.deploymentId) {
          navigationRef.navigate('DeploymentDetails', { deploymentId: data.deploymentId });
        } else if (data.projectId) {
          navigationRef.navigate('ProjectDetails', { projectId: data.projectId });
        }
      });
    } catch {
      // Notifications listener not supported on this platform
    }
    return () => {
      try {
        sub?.remove();
      } catch {}
    };
  }, []);

  if (!isReady) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Splash" component={SplashScreen} />
        {userToken ? (
          <RootStack.Screen name="App" component={AppTabs} />
        ) : (
          <RootStack.Screen name="Login" component={LoginScreen} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
