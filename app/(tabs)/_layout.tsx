import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, Tabs } from 'expo-router';
import { Pressable } from 'react-native';

import { Colors, Typography } from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={24} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        headerShown: useClientOnlyValue(false, true),
        tabBarStyle: {
          backgroundColor: 'rgba(19, 19, 20, 0.95)',
          borderTopColor: 'rgba(255, 255, 255, 0.05)',
          height: 85,
          paddingBottom: 25,
          paddingTop: 10,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontFamily: Typography.label,
          fontSize: 10,
          letterSpacing: 0.5,
        },
        headerStyle: {
          backgroundColor: Colors.background,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTitleStyle: {
          color: Colors.textPrimary,
          fontFamily: Typography.headline,
          fontSize: 18,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'DASHBOARD',
          tabBarIcon: ({ color }) => <TabBarIcon name="flash" color={color} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'PROGRESS',
          tabBarIcon: ({ color }) => <TabBarIcon name="area-chart" color={color} />,
        }}
      />
    </Tabs>
  );
}
