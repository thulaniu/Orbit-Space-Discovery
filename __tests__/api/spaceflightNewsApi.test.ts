import { configureStore } from '@reduxjs/toolkit';
import { spaceflightNewsApi, transformArticleToDiscoveryItem } from '../../src/services/api/spaceflightNewsApi';

it('fetches a discovery directly by its article ID', async () => {
  jest.useFakeTimers();
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ id: 12345, title: 'Archived story', published_at: '2024-01-15' }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    }),
  );
  const store = configureStore({
    reducer: { [spaceflightNewsApi.reducerPath]: spaceflightNewsApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(spaceflightNewsApi.middleware),
  });
  try {
    const result = await store.dispatch(spaceflightNewsApi.endpoints.getArticle.initiate('12345')).unwrap();
    expect(result.id).toBe('12345');
    expect(new URL((fetchMock.mock.calls[0][0] as Request).url).pathname).toBe('/v4/articles/12345/');
  } finally {
    store.dispatch(spaceflightNewsApi.util.resetApiState());
    fetchMock.mockRestore();
    jest.clearAllTimers();
    jest.useRealTimers();
  }
});

it('combines category filters with search and pagination', async () => {
  jest.useFakeTimers();
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response(JSON.stringify({ results: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  const store = configureStore({
    reducer: { [spaceflightNewsApi.reducerPath]: spaceflightNewsApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(spaceflightNewsApi.middleware),
  });
  try {
    for (const category of ['all', 'launches', 'events', 'featured'] as const) {
      await store.dispatch(spaceflightNewsApi.endpoints.getArticles.initiate({
        page: 2, limit: 20, search: 'moon', category,
      })).unwrap();
    }
    const urls = fetchMock.mock.calls.map(([request]) => new URL((request as Request).url));
    for (const url of urls) {
      expect(url.searchParams.get('search')).toBe('moon');
      expect(url.searchParams.get('offset')).toBe('20');
    }
    expect(urls[0].searchParams.has('has_launch')).toBe(false);
    expect(urls[1].searchParams.get('has_launch')).toBe('true');
    expect(urls[2].searchParams.get('has_event')).toBe('true');
    expect(urls[3].searchParams.get('is_featured')).toBe('true');
  } finally {
    store.dispatch(spaceflightNewsApi.util.resetApiState());
    fetchMock.mockRestore();
    jest.clearAllTimers();
    jest.useRealTimers();
  }
});

describe('Spaceflight News API - Response Transformation', () => {
  describe('transformArticleToDiscoveryItem', () => {
    it('should transform article response to DiscoveryItem model', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'SpaceX Launches Starship Mission',
        summary: 'SpaceX successfully launches another Starship test flight.',
        image_url: 'https://cdn.example.com/spacex_starship.jpg',
        url: 'https://example.com/spacex-starship-launch',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed).toBeDefined();
      expect(transformed.id).toBe('12345');
      expect(transformed.title).toBe('SpaceX Launches Starship Mission');
      expect(transformed.summary).toBe('SpaceX successfully launches another Starship test flight.');
      expect(transformed.imageUrl).toBe('https://cdn.example.com/spacex_starship.jpg');
      expect(transformed.url).toBe('https://example.com/spacex-starship-launch');
      expect(transformed.source).toBe('spaceflight-news');
      expect(transformed.publishedAt).toBe('2024-01-15T10:30:00Z');
    });

    it('should handle missing image_url with undefined', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'SpaceX Launches Starship Mission',
        summary: 'SpaceX successfully launches another Starship test flight.',
        url: 'https://example.com/spacex-starship-launch',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.imageUrl).toBeUndefined();
    });

    it('should handle missing title with Untitled', () => {
      const mockArticleResponse = {
        id: 12345,
        summary: 'SpaceX successfully launches another Starship test flight.',
        image_url: 'https://cdn.example.com/spacex_starship.jpg',
        url: 'https://example.com/spacex-starship-launch',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.title).toBe('Untitled');
    });

    it('should handle missing summary with empty string', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'SpaceX Launches Starship Mission',
        image_url: 'https://cdn.example.com/spacex_starship.jpg',
        url: 'https://example.com/spacex-starship-launch',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.summary).toBe('');
    });

    it('should use description as fallback for summary', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'SpaceX Launches Starship Mission',
        description: 'An alternative description field',
        url: 'https://example.com/spacex-starship-launch',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.summary).toBe('An alternative description field');
    });

    it('should convert numeric ID to string for consistency', () => {
      const mockArticleResponse = {
        id: 999,
        title: 'Test Article',
        summary: 'Test summary',
        url: 'https://example.com/test',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(typeof transformed.id).toBe('string');
      expect(transformed.id).toBe('999');
    });
  });

  describe('Type Safety', () => {
    it('should produce valid DiscoveryItem with all required fields', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'SpaceX Launches Starship Mission',
        summary: 'SpaceX successfully launches another Starship test flight.',
        image_url: 'https://cdn.example.com/spacex_starship.jpg',
        url: 'https://example.com/spacex-starship-launch',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      // Type guard: check required DiscoveryItem fields
      expect(typeof transformed.id).toBe('string');
      expect(typeof transformed.title).toBe('string');
      expect(typeof transformed.source).toBe('string');
      expect(typeof transformed.publishedAt).toBe('string');
    });
  });

  describe('Source and Type Consistency', () => {
    it('should always set source to spaceflight-news', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'Test Article',
        summary: 'Test summary',
        url: 'https://example.com/test',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.source).toBe('spaceflight-news');
    });
  });

  describe('URL Field Mapping', () => {
    it('should map url from article', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'Test Article',
        summary: 'Test summary',
        url: 'https://example.com/my-article',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.url).toBe('https://example.com/my-article');
    });
  });

  describe('Field Priority', () => {
    it('should prefer summary over description', () => {
      const mockArticleResponse = {
        id: 12345,
        title: 'Test Article',
        summary: 'Primary summary',
        description: 'Secondary description',
        url: 'https://example.com/test',
        published_at: '2024-01-15T10:30:00Z',
      };

      const transformed = transformArticleToDiscoveryItem(mockArticleResponse);

      expect(transformed.summary).toBe('Primary summary');
    });
  });
});
