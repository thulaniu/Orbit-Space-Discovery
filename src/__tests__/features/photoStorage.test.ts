import { Dirs, FileSystem } from 'react-native-file-access';
import { removeOwnedPhoto, savePhoto } from '../../services/storage/photoStorage';

jest.mock('react-native-file-access', () => ({
  Dirs: { DocumentDir: '/private/documents' },
  FileSystem: { cp: jest.fn(), exists: jest.fn(), unlink: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(FileSystem.cp).mockResolvedValue();
  jest.mocked(FileSystem.exists).mockResolvedValue(true);
  jest.mocked(FileSystem.unlink).mockResolvedValue();
});

it('copies a picker file to private document storage', async () => {
  const uri = await savePhoto('file:///cache/source.png', 'image/png');
  expect(uri).toMatch(/^file:\/\/\/private\/documents\/orbit-photo-[a-z0-9.-]+\.png$/);
  expect(FileSystem.cp).toHaveBeenCalledWith('file:///cache/source.png', uri.slice(7));
});

it('only deletes Orbit-owned copies, not arbitrary photos', async () => {
  await removeOwnedPhoto('file:///external/photo.jpg');
  await removeOwnedPhoto(`file://${Dirs.DocumentDir}/orbit-photo-../external.jpg`);
  expect(FileSystem.unlink).not.toHaveBeenCalled();
  await removeOwnedPhoto(`file://${Dirs.DocumentDir}/orbit-photo-123-test.jpg`);
  expect(FileSystem.unlink).toHaveBeenCalledWith('/private/documents/orbit-photo-123-test.jpg');
});
