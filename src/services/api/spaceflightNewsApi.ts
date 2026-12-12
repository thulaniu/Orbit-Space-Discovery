/**
 * Spaceflight News API - RTK Query integration
 * 
 * Uses Spaceflight News API for articles about space missions, launches, and exploration.
 * See: https://api.spaceflightnewsapi.net/
 * 
 * Features:
 * - Paginated article listing with search
 * - No API key required (public API)
 * - Automatic caching via RTK Query
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { DiscoveryItem } from '../../types';

export type ArticleCategory = 'all' | 'launches' | 'events' | 'featured';

/**
 * Transform Spaceflight News API article to normalized DiscoveryItem model
 */
export const transformArticleToDiscoveryItem = (article: any): DiscoveryItem => ({
  id: article.id.toString(), // Normalize to string for consistent IDs
  source: 'spaceflight-news' as const,
  title: article.title || 'Untitled',
  summary: article.summary || article.description || '',
  imageUrl: article.image_url || undefined,
  publishedAt: article.published_at,
  url: article.url, // Original article link
});

export const spaceflightNewsApi = createApi({
  reducerPath: 'spaceflightNewsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.spaceflightnewsapi.net/v4',
  }),
  endpoints: (builder) => ({
    /**
     * Get paginated articles with optional search
     * @param page - Page number (1-indexed)
     * @param limit - Items per page (10-100, default 10)
     * @param search - Search query (optional)
     */
    getArticles: builder.query<
      DiscoveryItem[],
      { page?: number; limit?: number; search?: string; category?: ArticleCategory }
    >({
      query: ({ page = 1, limit = 10, search, category = 'all' }) => {
        const offset = (page - 1) * limit;
        return {
          url: '/articles',
          params: {
            limit,
            offset,
            ...(search && { search }),
            ...(category === 'launches' && { has_launch: true }),
            ...(category === 'events' && { has_event: true }),
            ...(category === 'featured' && { is_featured: true }),
          },
        };
      },
      transformResponse: (response: any): DiscoveryItem[] => {
        try {
          if (!response.results || !Array.isArray(response.results)) {
            console.warn('Unexpected Spaceflight News response format:', response);
            return [];
          }
          return response.results.map(transformArticleToDiscoveryItem);
        } catch (error) {
          console.error('Error transforming Spaceflight News response:', error);
          throw new Error('Failed to parse Spaceflight News response');
        }
      },
    }),

    getArticle: builder.query<DiscoveryItem, string>({
      query: (id) => `/articles/${encodeURIComponent(id)}/`,
      transformResponse: transformArticleToDiscoveryItem,
    }),

    /**
     * Get featured articles only
     */
    getFeaturedArticles: builder.query<DiscoveryItem[], void>({
      query: () => ({
        url: '/articles',
        params: {
          limit: 10,
          featured: true,
        },
      }),
      transformResponse: (response: any): DiscoveryItem[] => {
        try {
          return response.results?.map(transformArticleToDiscoveryItem) || [];
        } catch (error) {
          console.error('Error transforming featured articles response:', error);
          throw new Error('Failed to parse featured articles response');
        }
      },
    }),
  }),
});

export const { useGetArticlesQuery, useGetArticleQuery, useGetFeaturedArticlesQuery } = spaceflightNewsApi;
