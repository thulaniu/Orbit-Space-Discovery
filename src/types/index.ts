/**
 * Global TypeScript type definitions
 */

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface DiscoveryItem {
  id: string;
  source: 'nasa-apod' | 'spaceflight-news';
  title: string;
  summary: string;
  imageUrl?: string;
  publishedAt: string;
  url?: string;
  credit?: string;
}

export interface Favorite extends DiscoveryItem {
  savedAt: string;
  note?: string;
  photoUrls?: string[]; // Personal photos attached to this favorite
}

export interface FavoritesState {
  items: Favorite[];
  isLoading: boolean;
  error: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  context: Pick<DiscoveryItem, 'title' | 'summary' | 'source' | 'publishedAt' | 'url'> | null;
}

export interface PreferencesState {
  theme: 'light' | 'dark';
  language: 'en' | 'es' | 'fr';
}
