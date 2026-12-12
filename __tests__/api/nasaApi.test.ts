import { transformApodToDiscoveryItem } from '../../src/services/api/nasaApi';

describe('NASA APOD API - Response Transformation', () => {
  describe('transformApodToDiscoveryItem', () => {
    it('should transform APOD response to DiscoveryItem model', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'The Orion Nebula',
        explanation: 'A beautiful emission nebula in Orion constellation.',
        url: 'https://apod.nasa.gov/apod/image/2401/orion_small.jpg',
        hdurl: 'https://apod.nasa.gov/apod/image/2401/orion_hd.jpg',
        copyright: '© NASA/ESA',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed).toBeDefined();
      expect(transformed.id).toBe('2024-01-15');
      expect(transformed.title).toBe('The Orion Nebula');
      expect(transformed.summary).toBe('A beautiful emission nebula in Orion constellation.');
      expect(transformed.imageUrl).toBe('https://apod.nasa.gov/apod/image/2401/orion_hd.jpg');
      expect(transformed.credit).toBe('© NASA/ESA');
      expect(transformed.source).toBe('nasa-apod');
      expect(transformed.publishedAt).toBe('2024-01-15');
    });

    it('should not use an article URL as an image when hdurl is missing', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'The Orion Nebula',
        explanation: 'A beautiful emission nebula.',
        url: 'https://apod.nasa.gov/apod/image/2401/orion_small.jpg',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.imageUrl).toBeUndefined();
    });

    it('should handle missing optional fields with defaults', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'The Orion Nebula',
        explanation: 'A beautiful emission nebula.',
        url: 'https://apod.nasa.gov/apod/image/2401/orion_small.jpg',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.credit).toBeUndefined();
    });

    it('should handle missing title with Untitled', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        explanation: 'A beautiful emission nebula.',
        url: 'https://apod.nasa.gov/apod/image/2401/orion_small.jpg',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.title).toBe('Untitled');
    });

    it('should handle missing summary with empty string', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'The Orion Nebula',
        url: 'https://apod.nasa.gov/apod/image/2401/orion_small.jpg',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.summary).toBe('');
    });

    it('should use url preference: hdurl > url', () => {
      const mockWithBoth = {
        date: '2024-01-15',
        title: 'Test',
        explanation: 'Test',
        url: 'https://apod.nasa.gov/small.jpg',
        hdurl: 'https://apod.nasa.gov/hd.jpg',
      };

      const transformed = transformApodToDiscoveryItem(mockWithBoth);
      expect(transformed.imageUrl).toBe('https://apod.nasa.gov/hd.jpg');
    });
  });

  describe('Type Safety', () => {
    it('should produce valid DiscoveryItem with all required fields', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'The Orion Nebula',
        explanation: 'A beautiful emission nebula.',
        hdurl: 'https://apod.nasa.gov/apod/image/2401/orion_hd.jpg',
        copyright: '© NASA/ESA',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      // Type guard: check required DiscoveryItem fields
      expect(typeof transformed.id).toBe('string');
      expect(typeof transformed.title).toBe('string');
      expect(typeof transformed.summary).toBe('string');
      expect(typeof transformed.imageUrl).toBe('string');
      expect(typeof transformed.source).toBe('string');
      expect(typeof transformed.publishedAt).toBe('string');
    });
  });

  describe('Source Consistency', () => {
    it('should always set source to nasa-apod', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'Test',
        explanation: 'Test explanation',
        url: 'https://apod.nasa.gov/apod/image/test.jpg',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.source).toBe('nasa-apod');
    });
  });

  describe('Date Handling', () => {
    it('should use date as ID', () => {
      const mockApodResponse = {
        date: '2024-12-25',
        title: 'Christmas APOD',
        explanation: 'An APOD for Christmas',
        url: 'https://apod.nasa.gov/apod/image/christmas.jpg',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.id).toBe('2024-12-25');
      expect(transformed.publishedAt).toBe('2024-12-25');
    });
  });

  describe('URL Handling', () => {
    it('should use the article permalink', () => {
      const mockApodResponse = {
        date: '2024-01-15',
        title: 'Test',
        explanation: 'Test explanation',
        url: 'https://apod.nasa.gov/apod/image/test.jpg',
        permalink: 'https://science.nasa.gov/image-article/test/',
        media_type: 'image',
      };

      const transformed = transformApodToDiscoveryItem(mockApodResponse);

      expect(transformed.url).toBe('https://science.nasa.gov/image-article/test/');
    });
  });
});
