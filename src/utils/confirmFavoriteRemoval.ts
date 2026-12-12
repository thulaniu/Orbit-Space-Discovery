import { Alert } from 'react-native';
import { Favorite } from '../types';

export function confirmFavoriteRemoval(favorite: Favorite, onRemove: () => void): void {
  if (!favorite.note && !favorite.photoUrls?.length) {
    onRemove();
    return;
  }
  Alert.alert('Remove favorite?', 'This also removes its personal note and photos.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Remove', style: 'destructive', onPress: onRemove },
  ]);
}
