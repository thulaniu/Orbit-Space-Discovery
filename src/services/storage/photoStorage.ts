import { Dirs, FileSystem } from 'react-native-file-access';

const photoPrefix = 'orbit-photo-';

export async function savePhoto(uri: string, mimeType?: string): Promise<string> {
  const extension = mimeType === 'image/png' ? 'png'
    : mimeType === 'image/webp' ? 'webp'
    : mimeType === 'image/heic' ? 'heic'
    : mimeType === 'image/heif' ? 'heif'
    : 'jpg';
  const filename = `${photoPrefix}${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
  const target = `${Dirs.DocumentDir}/${filename}`;
  await FileSystem.cp(uri, target);
  return `file://${target}`;
}

export async function removeOwnedPhoto(uri: string): Promise<void> {
  const prefix = `file://${Dirs.DocumentDir}/${photoPrefix}`;
  if (!uri.startsWith(prefix) || !/^[a-z0-9.-]+$/.test(uri.slice(prefix.length))) return;
  const path = uri.slice('file://'.length);
  if (await FileSystem.exists(path)) await FileSystem.unlink(path);
}
