/**
 * NASA APOD API - RTK Query integration
 * 
 * Uses NASA's Astronomy Picture of the Day API.
 * See: https://api.nasa.gov/
 * 
 * Set NASA_API_KEY in the project's .env file.
 */

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { NASA_API_KEY } from '@env';
import { DiscoveryItem } from '../../types';

const getNasaApiKey = (): string => {
  if (!NASA_API_KEY?.trim()) {
    throw new Error('NASA_API_KEY is missing from .env');
  }
  return NASA_API_KEY.trim();
};

interface ApodResponse {
  date: string;
  title?: string;
  explanation?: string;
  hdurl?: string;
  permalink?: string;
  url?: string;
  credit?: string;
  copyright?: string;
  media_type?: string;
}

const dateCode = (date: string): string | undefined => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return undefined;
  }
  return date.slice(2).replace(/-/g, '');
};

export const transformApodToDiscoveryItem = (response: ApodResponse): DiscoveryItem => ({
  id: response.date,
  source: 'nasa-apod' as const,
  title: response.title || 'Untitled',
  summary: response.explanation || '',
  imageUrl: response.hdurl || undefined,
  publishedAt: response.date,
  credit: response.copyright || response.credit || undefined,
  url: response.permalink || response.url || undefined,
});

export const nasaApi = createApi({
  reducerPath: 'nasaApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://science.nasa.gov/wp-json/wp/v2/apod-basic/',
  }),
  endpoints: (builder) => ({
    /**
     * Get today's or specific date's APOD
     * @param date - ISO 8601 date string (YYYY-MM-DD), defaults to today
     */
    getApod: builder.query<DiscoveryItem, { date?: string }>({
      async queryFn({ date }, _api, _extraOptions, baseQuery) {
        const code = date !== undefined ? dateCode(date) : undefined;
        if (date !== undefined && !code) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid APOD date' } };
        }
        const result = await baseQuery({
          url: code || '',
          params: { api_key: getNasaApiKey(), ...(date !== undefined ? {} : { per_page: 1 }) },
        });
        if (result.error) return { error: result.error };
        const response = date !== undefined ? result.data : Array.isArray(result.data) ? result.data[0] : undefined;
        if (!response || typeof response !== 'object' || typeof response.date !== 'string'
          || (date !== undefined && response.date !== date)) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Unexpected APOD response' } };
        }
        return { data: transformApodToDiscoveryItem(response) };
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
      async queryFn({ startDate, endDate }, _api, _extraOptions, baseQuery) {
        const startCode = dateCode(startDate);
        const endCode = dateCode(endDate);
        if (!startCode || !endCode || startDate > endDate) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid APOD date range' } };
        }
        const items: DiscoveryItem[] = [];
        let page = 1;
        let totalPages = 1;
        do {
          const result = await baseQuery({
            url: '',
            params: {
              api_key: getNasaApiKey(),
              date_from: startCode,
              date_to: endCode,
              per_page: 25,
              page,
            },
          });
          if (result.error) return { error: result.error };
          if (!Array.isArray(result.data)
            || result.data.some((item) => !item || typeof item.date !== 'string')) {
            return { error: { status: 'CUSTOM_ERROR', error: 'Unexpected APOD range response' } };
          }
          const header = result.meta?.response?.headers.get('x-wp-totalpages');
          const parsedPages = header === null || header === undefined ? NaN : Number(header);
          if (!Number.isInteger(parsedPages) || parsedPages < 0) {
            return { error: { status: 'CUSTOM_ERROR', error: 'Missing APOD pagination information' } };
          }
          totalPages = parsedPages;
          items.push(...result.data.map(transformApodToDiscoveryItem));
          page += 1;
        } while (page <= totalPages);
        return { data: items };
      },
    }),
  }),
});

export const { useGetApodQuery, useGetApodRangeQuery } = nasaApi;
