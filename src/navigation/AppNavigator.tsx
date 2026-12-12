/**
 * App Navigator
 * Main tab-based navigation after authentication
 * Tabs: Home, Explore, Favorites, Chat, Profile
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Compass, Heart, Home, MessageCircle, User } from 'react-native-feather';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { ExploreScreen } from '../features/explore/screens/ExploreScreen';
import { FavoritesScreen } from '../features/favorites/screens/FavoritesScreen';
import { ChatScreen } from '../features/chat/screens/ChatScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { DetailsScreen } from '../features/discovery/screens/DetailsScreen';
import { theme } from '../theme';
import { AppStackParamList, MainTabParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const createTabIcon = (Icon: typeof Home) => ({ color }: { color: string }) => (
  <Icon size={theme.iconSizes.large} color={color} />
);
const tabIcons: Record<string, ReturnType<typeof createTabIcon> | undefined> = {
  HomeStack: createTabIcon(Home),
  ExploreStack: createTabIcon(Compass),
  FavoritesStack: createTabIcon(Heart),
  ChatStack: createTabIcon(MessageCircle),
  ProfileStack: createTabIcon(User),
};

const HomeStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen
        name="DetailsScreen"
        component={DetailsScreen}
        options={() => ({
          presentation: 'modal',
        })}
      />
    </Stack.Navigator>
  );
};

const ExploreStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ExploreScreen" component={ExploreScreen} />
      <Stack.Screen
        name="DetailsScreen"
        component={DetailsScreen}
        options={() => ({
          presentation: 'modal',
        })}
      />
    </Stack.Navigator>
  );
};

const FavoritesStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="FavoritesScreen" component={FavoritesScreen} />
      <Stack.Screen
        name="DetailsScreen"
        component={DetailsScreen}
        options={() => ({
          presentation: 'modal',
        })}
      />
    </Stack.Navigator>
  );
};

const ChatStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ChatScreen" component={ChatScreen} />
    </Stack.Navigator>
  );
};

const ProfileStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      {/* Future: SettingsScreen, AccountScreen */}
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.highlight,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: theme.componentStyles.tabBar,
        tabBarLabelStyle: theme.componentStyles.tabLabel,
        tabBarIcon: tabIcons[route.name],
      })}
    >
      <Tab.Screen
        name="HomeStack"
        component={HomeStack}
        options={{ title: 'Home', tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="ExploreStack"
        component={ExploreStack}
        options={{ title: 'Explore', tabBarLabel: 'Explore' }}
      />
      <Tab.Screen
        name="FavoritesStack"
        component={FavoritesStack}
        options={{ title: 'Favorites', tabBarLabel: 'Favorites' }}
      />
      <Tab.Screen
        name="ChatStack"
        component={ChatStack}
        options={{ title: 'Chat', tabBarLabel: 'Chat' }}
      />
      <Tab.Screen
        name="ProfileStack"
        component={ProfileStack}
        options={{ title: 'Profile', tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};
