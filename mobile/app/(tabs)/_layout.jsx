import { View } from 'react-native';
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="(tabs)/index" options={{ title: 'Home' }} />
      <Tabs.Screen name="(tabs)/projects" options={{ title: 'Projects' }} />
      <Tabs.Screen name="(tabs)/alerts" options={{ title: 'Alerts' }} />
      <Tabs.Screen name="(tabs)/settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
