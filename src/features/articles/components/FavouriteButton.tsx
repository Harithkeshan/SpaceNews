import React, {useEffect, useRef} from 'react';
import {Animated, Pressable, StyleSheet, Vibration} from 'react-native';
import {Icon} from '../../../shared/components/Icon';
import {colors, radius, sizes} from '../../../shared/theme';

type Props = {active: boolean; onPress: () => void; overlay?: boolean};

// Heart toggle. When a story is saved the heart pops, a ring spreads out from
// it and the phone gives a short buzz.
export function FavouriteButton({active, onPress, overlay}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const ring = useRef(new Animated.Value(1)).current;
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
    if (active) {
      Vibration.vibrate(20);
      ring.setValue(0);
      Animated.timing(ring, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [active, scale, ring]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? 'Remove from favourites' : 'Add to favourites'}
      onPress={onPress}
      hitSlop={4}
      style={[styles.btn, overlay && styles.overlay]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            opacity: ring.interpolate({inputRange: [0, 1], outputRange: [0.8, 0]}),
            transform: [
              {scale: ring.interpolate({inputRange: [0, 1], outputRange: [0.6, 1.8]})},
            ],
          },
        ]}
      />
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
  ring: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.accent,
  },
});
