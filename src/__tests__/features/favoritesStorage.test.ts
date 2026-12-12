import AsyncStorage from '@react-native-async-storage/async-storage';
import { asyncStorageService } from '../../services/storage/asyncStorageService';
import { removeOwnedPhoto } from '../../services/storage/photoStorage';
import { Favorite } from '../../types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));
jest.mock('../../services/storage/photoStorage', () => ({ removeOwnedPhoto: jest.fn() }));

const favorite: Favorite = {
  id: '1', source: 'spaceflight-news', title: 'Article', summary: 'News',
  publishedAt: '2026-01-01', savedAt: '2026-01-01', note: 'My note', photoUrls: ['file://old'],
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(null);
  jest.mocked(AsyncStorage.setItem).mockResolvedValue();
  jest.mocked(removeOwnedPhoto).mockResolvedValue();
});

it('restores saved notes and photos without replacing them with empty data', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify([favorite]));
  await expect(asyncStorageService.getFavorites()).resolves.toEqual([favorite]);
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

it('serializes writes and removes only photos no longer referenced after saving', async () => {
  let stored = JSON.stringify([favorite]);
  jest.mocked(AsyncStorage.getItem).mockImplementation(async () => stored);
  jest.mocked(AsyncStorage.setItem).mockImplementation(async (_key, value) => { stored = value; });
  const updated = { ...favorite, note: 'Updated', photoUrls: ['file://new'] };
  await Promise.all([
    asyncStorageService.saveFavorites([updated]),
    asyncStorageService.saveFavorites([{ ...updated, note: 'Latest' }]),
  ]);
  expect(JSON.parse(stored)[0].note).toBe('Latest');
  expect(removeOwnedPhoto).toHaveBeenCalledTimes(1);
  expect(removeOwnedPhoto).toHaveBeenCalledWith('file://old');
});

it('surfaces invalid saved data rather than silently replacing it', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue('{"invalid":true}');
  await expect(asyncStorageService.getFavorites()).rejects.toThrow('Invalid saved favorites');
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
