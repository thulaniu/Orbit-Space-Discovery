import React from 'react';
import { Alert, NativeModules, Platform, ScrollView, Text, TextInput } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NoteEditor } from '../../components/NoteEditor';
import { PhotoGallery } from '../../components/PhotoGallery';
import { PhotoAttachmentButton } from '../../components/PhotoAttachmentButton';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { savePhoto } from '../../services/storage/photoStorage';

jest.mock('react-native-feather', () => ({
  Camera: 'Camera', Image: 'Image', Plus: 'Plus', Trash2: 'Trash2', X: 'X',
}));
jest.mock('react-native-image-picker', () => ({ launchCamera: jest.fn(), launchImageLibrary: jest.fn() }));
jest.mock('../../services/storage/photoStorage', () => ({ savePhoto: jest.fn() }));

afterEach(() => jest.clearAllMocks());

const chooseSource = async (tree: ReactTestRenderer.ReactTestRenderer, source: string) => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  act(() => tree.root.findByProps({ accessibilityLabel: 'Add photo' }).props.onPress());
  const choice = alert.mock.calls[0][2]?.find((button) => button.text === source);
  if (!choice?.onPress) throw new Error('Photo source choice missing');
  alert.mockRestore();
  await act(async () => { choice.onPress?.(); });
};

it('enforces the note limit and saves an edited note', () => {
  const onSave = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => {
    renderer = ReactTestRenderer.create(<NoteEditor visible initialNote="Old" onSave={onSave} onCancel={jest.fn()} />);
  });
  if (!renderer) throw new Error('Editor did not render');
  const tree = renderer;
  const input = tree.root.findByType(TextInput);
  expect(input.props.maxLength).toBe(500);
  act(() => input.props.onChangeText('x'.repeat(501)));
  expect(input.props.value).toBe('Old');
  act(() => input.props.onChangeText(' Updated '));
  act(() => tree.root.findByProps({ accessibilityLabel: 'Update note' }).props.onPress());
  act(() => tree.unmount());
  expect(onSave).toHaveBeenCalledWith('Updated');
});

it('allows an existing note to be cleared', () => {
  const onSave = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => {
    renderer = ReactTestRenderer.create(<NoteEditor visible initialNote="Old" onSave={onSave} onCancel={jest.fn()} />);
  });
  if (!renderer) throw new Error('Editor did not render');
  const tree = renderer;
  act(() => tree.root.findByType(TextInput).props.onChangeText(''));
  const update = tree.root.findByProps({ accessibilityLabel: 'Update note' });
  expect(update.props.disabled).toBe(false);
  act(() => update.props.onPress());
  expect(onSave).toHaveBeenCalledWith('');
  act(() => tree.unmount());
});

it('opens the selected photo and confirms its removal', () => {
  const remove = jest.fn();
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => {
    renderer = ReactTestRenderer.create(
      <PhotoGallery dark photoUrls={['file://one', 'file://two']} onRemovePhoto={remove} />,
    );
  });
  if (!renderer) throw new Error('Gallery did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Preview photo 2' }).props.onPress());
  expect(tree.root.findAllByType(Text).some((text) => Array.isArray(text.props.children)
    && text.props.children.join('') === '2 / 2')).toBe(true);
  expect(tree.root.findAllByType(ScrollView).some((scroll) => scroll.props.contentOffset?.x > 0)).toBe(true);
  act(() => tree.root.findByProps({ accessibilityLabel: 'Remove previewed photo' }).props.onPress());
  const buttons = alert.mock.calls[0][2];
  if (!buttons?.[1]?.onPress) throw new Error('Remove confirmation missing');
  act(() => buttons[1].onPress?.());
  expect(remove).toHaveBeenCalledWith('file://two');
  alert.mockRestore();
  act(() => tree.unmount());
});

it('allows a photo preview without exposing removal in read-only galleries', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => {
    renderer = ReactTestRenderer.create(<PhotoGallery dark compact photoUrls={['file://one']} />);
  });
  if (!renderer) throw new Error('Gallery did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Preview photo 1' }).props.onPress());
  expect(tree.root.findByProps({ accessibilityLabel: 'Close photo preview' })).toBeTruthy();
  expect(tree.root.findAllByProps({ accessibilityLabel: 'Remove previewed photo' })).toHaveLength(0);
  act(() => tree.unmount());
});

it('copies a selected image to durable storage before attaching it', async () => {
  jest.mocked(launchImageLibrary).mockResolvedValue({
    assets: [{ uri: 'file://temporary', type: 'image/png' }],
  });
  jest.mocked(savePhoto).mockResolvedValue('file://documents/photo.png');
  const onPhotoSelected = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => {
    renderer = ReactTestRenderer.create(<PhotoAttachmentButton dark onPhotoSelected={onPhotoSelected} />);
  });
  if (!renderer) throw new Error('Photo button did not render');
  const tree = renderer;
  await chooseSource(tree, 'Choose from Gallery');
  expect(savePhoto).toHaveBeenCalledWith('file://temporary', 'image/png');
  expect(onPhotoSelected).toHaveBeenCalledWith('file://documents/photo.png');
  act(() => tree.unmount());
});

it('uses Android document selection when the system photo picker is unavailable', async () => {
  const platform = Object.getOwnPropertyDescriptor(Platform, 'OS');
  Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
  NativeModules.OrbitPhotoPicker = { open: jest.fn().mockResolvedValue({ uri: 'content://photo', type: 'image/png' }) };
  jest.mocked(launchImageLibrary).mockResolvedValue({
    errorCode: 'others', errorMessage: 'No Activity found to handle Intent',
  });
  jest.mocked(savePhoto).mockResolvedValue('file://documents/photo.png');
  const selected = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  try {
    act(() => {
      renderer = ReactTestRenderer.create(<PhotoAttachmentButton onPhotoSelected={selected} />);
    });
    if (!renderer) throw new Error('Photo button did not render');
    const tree = renderer;
    await chooseSource(tree, 'Choose from Gallery');
    expect(NativeModules.OrbitPhotoPicker.open).toHaveBeenCalledTimes(1);
    expect(savePhoto).toHaveBeenCalledWith('content://photo', 'image/png');
    expect(selected).toHaveBeenCalledWith('file://documents/photo.png');
    act(() => tree.unmount());
  } finally {
    delete NativeModules.OrbitPhotoPicker;
    if (platform) Object.defineProperty(Platform, 'OS', platform);
  }
});

it('copies a captured camera photo before attaching it', async () => {
  jest.mocked(launchCamera).mockResolvedValue({ assets: [{ uri: 'file://camera', type: 'image/jpeg' }] });
  jest.mocked(savePhoto).mockResolvedValue('file://documents/camera.jpg');
  const selected = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<PhotoAttachmentButton onPhotoSelected={selected} />); });
  if (!renderer) throw new Error('Photo button did not render');
  await chooseSource(renderer, 'Take Photo');
  expect(savePhoto).toHaveBeenCalledWith('file://camera', 'image/jpeg');
  expect(selected).toHaveBeenCalledWith('file://documents/camera.jpg');
  act(() => renderer?.unmount());
});

it('reports denied camera access without attaching a photo', async () => {
  jest.mocked(launchCamera).mockResolvedValue({ errorCode: 'permission' });
  const selected = jest.fn();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<PhotoAttachmentButton onPhotoSelected={selected} />); });
  if (!renderer) throw new Error('Photo button did not render');
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  act(() => renderer?.root.findByProps({ accessibilityLabel: 'Add photo' }).props.onPress());
  const choice = alert.mock.calls[0][2]?.find((button) => button.text === 'Take Photo');
  if (!choice?.onPress) throw new Error('Camera choice missing');
  await act(async () => { choice.onPress?.(); });
  expect(alert).toHaveBeenCalledWith('Error', expect.stringContaining('denied'));
  expect(selected).not.toHaveBeenCalled();
  alert.mockRestore();
  act(() => renderer?.unmount());
});
