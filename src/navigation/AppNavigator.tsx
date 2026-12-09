/**
 * App Navigator
 * Main tab-based navigation after authentication
 * Tabs: Home, Explore, Favorites, Chat, Profile
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { ExploreScreen } from '../features/explore/screens/ExploreScreen';
import { FavoritesScreen } from '../features/favorites/screens/FavoritesScreen';
import { ChatScreen } from '../features/chat/screens/ChatScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { DetailsScreen } from '../features/discovery/screens/DetailsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1E40AF',
        tabBarInactiveTintColor: '#9CA3AF',
      }}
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
