import { DiscoveryItem } from '../types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  HomeScreen: undefined;
  ExploreScreen: undefined;
  FavoritesScreen: undefined;
  DetailsScreen: { itemId: string; source: DiscoveryItem['source'] };
  ChatScreen: undefined;
  ProfileScreen: undefined;
};

export type MainTabParamList = {
  HomeStack: undefined;
  ExploreStack: undefined;
  FavoritesStack: undefined;
  ChatStack: undefined;
  ProfileStack: undefined;
};
