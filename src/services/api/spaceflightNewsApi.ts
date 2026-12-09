/**
 * Spaceflight News API - RTK Query definition
 * Placeholder for real implementation in later milestones
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { DiscoveryItem } from '../../types';

export const spaceflightNewsApi = createApi({
  reducerPath: 'spaceflightNewsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.spaceflightnewsapi.net/v4',
  }),
  endpoints: (builder) => ({
    // Get latest spaceflight news articles
    getArticles: builder.query<
      DiscoveryItem[],
      { page?: number; limit?: number; search?: string }
    >({
      query: ({ page = 1, limit = 10, search }) => ({
        url: '/articles',
        params: {
          limit,
          offset: (page - 1) * limit,
          search,
        },
      }),
      transformResponse: (response: any): DiscoveryItem[] =>
        response.results.map((article: any) => ({
          id: article.id,
          source: 'spaceflight-news',
          title: article.title,
          summary: article.summary,
          imageUrl: article.image_url,
          publishedAt: article.published_at,
          url: article.url,
        })),
    }),
  }),
});

export const { useGetArticlesQuery } = spaceflightNewsApi;
