/**
 * NASA APOD API - RTK Query integration
 * 
 * Uses NASA's Astronomy Picture of the Day API.
 * See: https://api.nasa.gov/
 * 
 * API Key: Use DEMO_KEY for development (50 requests/hour limit).
 * For production, register at https://api.nasa.gov/ and use personal key
 * stored in environment variable REACT_APP_NASA_API_KEY.
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { DiscoveryItem } from '../../types';

const getNasaApiKey = (): string => {
  // In a real app, this would read from environment variables
  // For now, use DEMO_KEY which has rate limits
  return 'DEMO_KEY';
};

/**
 * Transform NASA APOD response to normalized DiscoveryItem model
 * Handles both image and video media types
 */
export const transformApodToDiscoveryItem = (response: any): DiscoveryItem => ({
  id: response.date,
  source: 'nasa-apod' as const,
  title: response.title || 'Untitled',
  summary: response.explanation || '',
  imageUrl: response.hdurl || response.url, // Prefer hdurl (high definition) over standard url
  publishedAt: response.date,
  credit: response.copyright, // Optional attribution
  // Store full URL for external link
  url: 'https://apod.nasa.gov/',
});

export const nasaApi = createApi({
  reducerPath: 'nasaApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.nasa.gov',
  }),
  endpoints: (builder) => ({
    /**
     * Get today's or specific date's APOD
     * @param date - ISO 8601 date string (YYYY-MM-DD), defaults to today
     */
    getApod: builder.query<DiscoveryItem, { date?: string }>({
      query: ({ date }) => ({
        url: '/planetary/apod',
        params: {
          api_key: getNasaApiKey(),
          date,
        },
      }),
      transformResponse: (response: any): DiscoveryItem => {
        try {
          return transformApodToDiscoveryItem(response);
        } catch (error) {
          console.error('Error transforming APOD response:', error);
          throw new Error('Failed to parse APOD response');
        }
      },
    }),

    /**
     * Get APOD for a range of dates
     * @param startDate - ISO 8601 date string
     * @param endDate - ISO 8601 date string
     */
    getApodRange: builder.query<
      DiscoveryItem[],
      { startDate: string; endDate: string }
    >({
      query: ({ startDate, endDate }) => ({
        url: '/planetary/apod',
        params: {
          api_key: getNasaApiKey(),
          start_date: startDate,
          end_date: endDate,
        },
      }),
      transformResponse: (response: any[]): DiscoveryItem[] => {
        try {
          return response.map(transformApodToDiscoveryItem);
        } catch (error) {
          console.error('Error transforming APOD range response:', error);
          throw new Error('Failed to parse APOD range response');
        }
      },
    }),
  }),
});

export const { useGetApodQuery, useGetApodRangeQuery } = nasaApi;
