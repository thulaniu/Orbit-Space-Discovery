/**
 * NASA APOD API tests
 * Tests RTK Query APOD endpoint and data transformation
 */

import { configureStore } from '@reduxjs/toolkit';
import { nasaApi, transformApodToDiscoveryItem } from '../../services/api/nasaApi';

describe('NASA APOD API', () => {
  it('requests today, a specific date and all range pages from the new API', async () => {
    jest.useFakeTimers();
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async (request: RequestInfo | URL) => {
      const url = new URL((request as Request).url);
      const isRange = url.searchParams.has('date_from');
      const item = { date: url.searchParams.get('page') === '2' ? '2024-01-14' : '2024-01-15', title: 'APOD', explanation: 'Discovery' };
      return new Response(JSON.stringify(url.pathname.endsWith('/240115') ? item : [item]), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'x-wp-totalpages': isRange ? '2' : '1' },
      });
    });
    const store = configureStore({
      reducer: { [nasaApi.reducerPath]: nasaApi.reducer },
      middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(nasaApi.middleware),
    });

    try {
      const today = await store.dispatch(nasaApi.endpoints.getApod.initiate({})).unwrap();
      const dated = await store.dispatch(nasaApi.endpoints.getApod.initiate({ date: '2024-01-15' })).unwrap();
      const range = await store.dispatch(nasaApi.endpoints.getApodRange.initiate({
        startDate: '2024-01-01',
        endDate: '2024-01-15',
      })).unwrap();
      expect(today.id).toBe('2024-01-15');
      expect(dated.id).toBe('2024-01-15');
      expect(range.map((item) => item.id)).toEqual(['2024-01-15', '2024-01-14']);
      expect(fetchMock).toHaveBeenCalledTimes(4);
      const urls = fetchMock.mock.calls.map(([request]) => new URL((request as Request).url));
      expect(urls[0].origin + urls[0].pathname).toBe('https://science.nasa.gov/wp-json/wp/v2/apod-basic/');
      expect(urls[0].searchParams.get('per_page')).toBe('1');
      expect(urls[1].pathname).toBe('/wp-json/wp/v2/apod-basic/240115');
      expect(urls[2].searchParams.get('date_from')).toBe('240101');
      expect(urls[2].searchParams.get('date_to')).toBe('240115');
      expect(urls[3].searchParams.get('page')).toBe('2');
      for (const [request] of fetchMock.mock.calls) {
        expect(new URL((request as Request).url).searchParams.get('api_key')).toBe('test-nasa-key');
      }
    } finally {
      store.dispatch(nasaApi.util.resetApiState());
      fetchMock.mockRestore();
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  it('rejects invalid dates and a single-date response for the wrong day', async () => {
    jest.useFakeTimers();
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ date: '2024-01-16' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const store = configureStore({
      reducer: { [nasaApi.reducerPath]: nasaApi.reducer },
      middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(nasaApi.middleware),
    });

    try {
      await expect(store.dispatch(nasaApi.endpoints.getApod.initiate({ date: '' })).unwrap())
        .rejects.toMatchObject({ error: 'Invalid APOD date' });
      expect(fetchMock).not.toHaveBeenCalled();
      await expect(store.dispatch(nasaApi.endpoints.getApod.initiate({ date: '2024-01-15' })).unwrap())
        .rejects.toMatchObject({ error: 'Unexpected APOD response' });
    } finally {
      store.dispatch(nasaApi.util.resetApiState());
      fetchMock.mockRestore();
      jest.clearAllTimers();
      jest.useRealTimers();
    }
  });

  describe('transformApodToDiscoveryItem', () => {
    it('should transform APOD data to DiscoveryItem', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Galaxy Formation',
        explanation: 'A detailed look at galaxy formation',
        hdurl: 'https://apod.nasa.gov/apod/image/2024/galaxy_hd.jpg',
        url: 'https://science.nasa.gov/image-article/galaxy',
        permalink: 'https://science.nasa.gov/image-article/galaxy',
        copyright: 'NASA',
      };

      const result = transformApodToDiscoveryItem(mockApodData);

      expect(result.id).toBe('2024-01-15');
      expect(result.source).toBe('nasa-apod');
      expect(result.title).toBe('Galaxy Formation');
      expect(result.summary).toBe('A detailed look at galaxy formation');
      expect(result.imageUrl).toBe('https://apod.nasa.gov/apod/image/2024/galaxy_hd.jpg');
      expect(result.credit).toBe('NASA');
      expect(result.publishedAt).toBe('2024-01-15');
      expect(result.url).toBe('https://science.nasa.gov/image-article/galaxy');
    });

    it('should prefer hdurl over url for image', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Galaxy Formation',
        explanation: 'A detailed look at galaxy formation',
        hdurl: 'https://apod.nasa.gov/apod/image/2024/galaxy_hd.jpg',
        url: 'https://apod.nasa.gov/apod/image/2024/galaxy.jpg',
      };

      const result = transformApodToDiscoveryItem(mockApodData);

      expect(result.imageUrl).toBe('https://apod.nasa.gov/apod/image/2024/galaxy_hd.jpg');
    });

    it('does not use an article URL as an image when hdurl is missing', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Galaxy Formation',
        explanation: 'A detailed look at galaxy formation',
        url: 'https://apod.nasa.gov/apod/image/2024/galaxy.jpg',
      };

      const result = transformApodToDiscoveryItem(mockApodData);

      expect(result.imageUrl).toBeUndefined();
      expect(result.url).toBe('https://apod.nasa.gov/apod/image/2024/galaxy.jpg');
    });

    it('should handle missing copyright', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Galaxy Formation',
        explanation: 'A detailed look at galaxy formation',
        url: 'https://apod.nasa.gov/apod/image/2024/galaxy.jpg',
      };

      const result = transformApodToDiscoveryItem(mockApodData);

      expect(result.credit).toBeUndefined();
    });

    it('should handle missing image URLs', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Text Explanation',
        explanation: 'A text-only explanation',
        media_type: 'text',
      };

      const result = transformApodToDiscoveryItem(mockApodData);

      expect(result.imageUrl).toBeUndefined();
    });
  });
});

