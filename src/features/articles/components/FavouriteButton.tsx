import React, {useEffect, useRef} from 'react';
import {Animated, Pressable, StyleSheet} from 'react-native';
import {Icon} from '../../../shared/components/Icon';
import {colors, radius, sizes} from '../../../shared/theme';

type Props = {active: boolean; onPress: () => void; overlay?: boolean};

// Heart toggle with a small "pop" animation each time it changes.
export function FavouriteButton({active, onPress, overlay}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    Animated.sequence([
      Animated.spring(scale, {toValue: 1.35, useNativeDriver: true, speed: 40}),
      Animated.spring(scale, {toValue: 1, useNativeDriver: true, speed: 20}),
    ]).start();
  }, [active, scale]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? 'Remove from favourites' : 'Add to favourites'}
      onPress={onPress}
      hitSlop={4}
      style={[styles.btn, overlay && styles.overlay]}>
      <Animated.View style={{transform: [{scale}]}}>
        <Icon
          name="heart"
          size={22}
          color={active ? colors.accent : colors.textSecondary}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: sizes.minTouch,
    height: sizes.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {backgroundColor: colors.overlay, borderRadius: radius.pill},
});
