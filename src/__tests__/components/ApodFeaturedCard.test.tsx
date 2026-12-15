import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ApodFeaturedCard } from '../../components/ApodFeaturedCard';
import { htmlToText } from '../../utils/htmlText';
import { DiscoveryItem } from '../../types';

jest.mock('react-native-feather', () => ({ ArrowRight: 'ArrowRight', Heart: 'Heart' }));

const item: DiscoveryItem = {
  id: '2026-09-11',
  source: 'nasa-apod',
  title: 'The Southern Pinwheel',
  summary: '<strong>Explanation:</strong> A <a href="https://example.com">galaxy</a> &amp; stars.',
  credit: '<a href="mailto:test@example.org">Test Author</a> &amp; NASA',
  publishedAt: '2026-09-11',
};

it('shows readable APOD text and keeps details and favorite actions separate', () => {
  const onPress = jest.fn();
  const onFavoritePress = jest.fn();
  const result: { current?: ReactTestRenderer.ReactTestRenderer } = {};
  act(() => {
    result.current = ReactTestRenderer.create(
      <ApodFeaturedCard item={item} onPress={onPress} onFavoritePress={onFavoritePress} />,
    );
  });
  const renderer = result.current;
  if (!renderer) throw new Error('APOD card did not render');
  expect(renderer.root.findAllByType(Text).some(
    (node) => node.props.children === 'Explanation: A galaxy & stars.',
  )).toBe(true);
  expect(renderer.root.findAllByType(Text).some(
    (node) => Array.isArray(node.props.children) && node.props.children.join('') === '© Test Author & NASA',
  )).toBe(true);
  act(() => renderer.root.findByProps({ accessibilityLabel: 'View details for The Southern Pinwheel' }).props.onPress());
  expect(onPress).toHaveBeenCalledTimes(1);
  act(() => renderer.root.findByProps({ accessibilityLabel: 'Add to favorites' }).props.onPress({
    stopPropagation: jest.fn(),
  }));
  expect(onFavoritePress).toHaveBeenCalledWith(item);
  expect(onPress).toHaveBeenCalledTimes(1);
  act(() => renderer.unmount());
});

it('decodes numeric entities without failing on invalid code points', () => {
  expect(htmlToText('A&#32;B &#x1F680; &#99999999;')).toBe('A B \u{1F680} &#99999999;');
});
