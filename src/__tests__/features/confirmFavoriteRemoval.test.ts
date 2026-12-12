import { Alert } from 'react-native';
import { confirmFavoriteRemoval } from '../../utils/confirmFavoriteRemoval';
import { Favorite } from '../../types';

const item: Favorite = {
  id: '1', source: 'spaceflight-news', title: 'Discovery', summary: '',
  publishedAt: '2026-01-01', savedAt: '2026-01-01',
};

it('removes a favorite without personal content immediately', () => {
  const remove = jest.fn();
  confirmFavoriteRemoval(item, remove);
  expect(remove).toHaveBeenCalledTimes(1);
});

it('requires confirmation before removing personal content', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const remove = jest.fn();
  confirmFavoriteRemoval({ ...item, photoUrls: ['file://photo'] }, remove);
  expect(remove).not.toHaveBeenCalled();
  expect(alert).toHaveBeenCalledWith('Remove favorite?', expect.stringContaining('note and photos'), expect.any(Array));
  alert.mock.calls[0][2]?.[1]?.onPress?.();
  expect(remove).toHaveBeenCalledTimes(1);
  alert.mockRestore();
});
