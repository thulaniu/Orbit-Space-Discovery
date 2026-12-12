import React from 'react';
import { StyleSheet, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ErrorState } from '../../components/LoadingState';

jest.mock('react-native-feather', () => ({ AlertCircle: 'AlertCircle' }));

it('keeps error text readable and retry available', () => {
  const onRetry = jest.fn();
  const result: { current?: ReactTestRenderer.ReactTestRenderer } = {};
  act(() => {
    result.current = ReactTestRenderer.create(
      <ErrorState message="Could not load discoveries" onRetry={onRetry} />,
    );
  });
  const renderer = result.current;
  if (!renderer) {
    throw new Error('ErrorState did not render');
  }
  const message = renderer.root.findAllByType(Text)
    .find((node) => node.props.children === 'Could not load discoveries');
  expect(message).toBeDefined();
  const textStyle = StyleSheet.flatten(message?.props.style);
  expect(textStyle.lineHeight).toBeGreaterThanOrEqual(textStyle.fontSize);
  act(() => renderer.root.findByProps({ onPress: onRetry }).props.onPress());
  expect(onRetry).toHaveBeenCalledTimes(1);
  act(() => renderer.unmount());
});
