import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { DiscoveryCard } from '../../components/DiscoveryCard';
import { DiscoveryItem } from '../../types';

jest.mock('react-native-feather', () => ({ Heart: 'Heart' }));

const item: DiscoveryItem = {
  id: 'item-1',
  source: 'spaceflight-news',
  title: 'A discovery',
  summary: 'A summary',
  publishedAt: '2026-01-01',
};

describe('DiscoveryCard', () => {
  it.each(['full', 'compact', 'featured'] as const)(
    'keeps the %s favorite action separate from opening the card',
    (variant) => {
      const onPress = jest.fn();
      const onFavoritePress = jest.fn();
      const stopPropagation = jest.fn();
      const result: { current?: ReactTestRenderer.ReactTestRenderer } = {};
      act(() => {
        result.current = ReactTestRenderer.create(
          <DiscoveryCard item={item} variant={variant} onPress={onPress} onFavoritePress={onFavoritePress} />,
        );
      });
      const renderer = result.current;
      if (!renderer) throw new Error('DiscoveryCard did not render');
      act(() => {
        renderer.root.findByProps({ accessibilityLabel: 'Add to favorites' })
          .props.onPress({ stopPropagation });
      });
      expect(onFavoritePress).toHaveBeenCalledWith(item);
      expect(stopPropagation).toHaveBeenCalled();
      expect(onPress).not.toHaveBeenCalled();
      act(() => {
        renderer.update(
          <DiscoveryCard item={item} variant={variant} onPress={onPress} onFavoritePress={onFavoritePress} isFavorite />,
        );
      });
      expect(renderer.root.findByProps({ accessibilityLabel: 'Remove from favorites' })).toBeDefined();
      act(() => renderer.unmount());
    },
  );

  it('formats the visible summary without changing the saved item', () => {
    const onFavoritePress = jest.fn();
    const original = { ...item, summary: '\n<p>Space &amp; science</p>\n' };
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    act(() => {
      renderer = ReactTestRenderer.create(
        <DiscoveryCard item={original} onPress={jest.fn()} onFavoritePress={onFavoritePress} formatSummary />,
      );
    });
    if (!renderer) throw new Error('DiscoveryCard did not render');
    const tree = renderer;
    expect(tree.root.findAllByType(Text).some((text) => text.props.children === 'Space & science')).toBe(true);
    act(() => tree.root.findByProps({ accessibilityLabel: 'Add to favorites' }).props.onPress({
      stopPropagation: jest.fn(),
    }));
    expect(onFavoritePress).toHaveBeenCalledWith(original);
    act(() => tree.unmount());
  });
});
