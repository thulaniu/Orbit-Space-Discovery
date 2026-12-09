/**
 * NASA APOD API - RTK Query definition
 * Placeholder for real implementation in later milestones
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { DiscoveryItem } from '../../types';

export const nasaApi = createApi({
  reducerPath: 'nasaApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.nasa.gov',
  }),
  endpoints: (builder) => ({
    // Get APOD (Astronomy Picture of the Day)
    getApod: builder.query<DiscoveryItem, { date?: string }>({
      query: ({ date }) => ({
        url: '/planetary/apod',
        params: {
          api_key: 'DEMO_KEY', // Replace with env var in milestone 2
          date,
        },
      }),
      transformResponse: (response: any): DiscoveryItem => ({
        id: response.date,
        source: 'nasa-apod',
        title: response.title,
        summary: response.explanation,
        imageUrl: response.url,
        publishedAt: response.date,
        credit: response.copyright,
      }),
    }),

    // Get APOD range (multiple days)
    getApodRange: builder.query<DiscoveryItem[], { startDate: string; endDate: string }>({
      query: ({ startDate, endDate }) => ({
        url: '/planetary/apod',
        params: {
          api_key: 'DEMO_KEY',
          start_date: startDate,
          end_date: endDate,
        },
      }),
      transformResponse: (response: any[]): DiscoveryItem[] =>
        response.map((item) => ({
          id: item.date,
          source: 'nasa-apod',
          title: item.title,
          summary: item.explanation,
          imageUrl: item.url,
          publishedAt: item.date,
          credit: item.copyright,
        })),
    }),
  }),
});

export const { useGetApodQuery, useGetApodRangeQuery } = nasaApi;
