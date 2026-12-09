/**
 * NASA APOD API tests
 * Tests RTK Query APOD endpoint and data transformation
 */

import { transformApodToDiscoveryItem } from '../../services/api/nasaApi';

describe('NASA APOD API', () => {
  describe('transformApodToDiscoveryItem', () => {
    it('should transform APOD data to DiscoveryItem', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Galaxy Formation',
        explanation: 'A detailed look at galaxy formation',
        hdurl: 'https://apod.nasa.gov/apod/image/2024/galaxy_hd.jpg',
        url: 'https://apod.nasa.gov/apod/image/2024/galaxy.jpg',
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
      expect(result.url).toBe('https://apod.nasa.gov/');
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

    it('should handle missing hdurl and use url', () => {
      const mockApodData = {
        date: '2024-01-15',
        title: 'Galaxy Formation',
        explanation: 'A detailed look at galaxy formation',
        url: 'https://apod.nasa.gov/apod/image/2024/galaxy.jpg',
      };

      const result = transformApodToDiscoveryItem(mockApodData);

      expect(result.imageUrl).toBe('https://apod.nasa.gov/apod/image/2024/galaxy.jpg');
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

