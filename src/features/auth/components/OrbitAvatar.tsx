import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Image, StyleSheet, Text, View} from 'react-native';
import {useReduceMotion} from '../../../shared/hooks/useReduceMotion';
import {colors, radius, typography} from '../../../shared/theme';

const WRAP = 168;
const RING = 128;
const AVATAR = 88;
const DOT = 10;
const centred = (size: number) => (WRAP - size) / 2;

type Props = {imageUri?: string; initial: string};

// Profile picture with a soft glow, an orbit ring and a small satellite that
// circles it. The satellite stays still when "reduce motion" is on.
export function OrbitAvatar({imageUri, initial}: Props) {
  const reduceMotion = useReduceMotion();
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 16000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, spin]);

  const rotate = spin.interpolate({inputRange: [0, 1], outputRange: ['0deg', '360deg']});

  return (
    <View style={styles.wrap}>
      <View style={[styles.circle, styles.glowOuter]} />
      <View style={[styles.circle, styles.glowInner]} />
      <View style={[styles.circle, styles.ring]} />
      <Animated.View style={[styles.orbit, {transform: [{rotate}]}]}>
        <View style={styles.satellite} />
      </Animated.View>
      {imageUri ? (
        <Image source={{uri: imageUri}} style={[styles.circle, styles.avatar]} />
      ) : (
        <View style={[styles.circle, styles.avatar, styles.initialCircle]}>
          <Text style={styles.initial}>{initial}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {width: WRAP, height: WRAP, alignItems: 'center', justifyContent: 'center'},
  circle: {position: 'absolute', borderRadius: radius.pill},
  glowOuter: {
    width: WRAP,
    height: WRAP,
    top: 0,
    left: 0,
    backgroundColor: colors.accentGlow,
  },
  glowInner: {
    width: RING + 24,
    height: RING + 24,
    top: centred(RING + 24),
    left: centred(RING + 24),
    backgroundColor: colors.accentSoft,
  },
  ring: {
    width: RING,
    height: RING,
    top: centred(RING),
    left: centred(RING),
    borderWidth: 1.5,
    borderColor: colors.accent,
    opacity: 0.5,
  },
  orbit: {
    position: 'absolute',
    width: RING,
    height: RING,
    top: centred(RING),
    left: centred(RING),
  },
  satellite: {
    position: 'absolute',
    top: -DOT / 2,
    left: RING / 2 - DOT / 2,
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.background,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    top: centred(AVATAR),
    left: centred(AVATAR),
    backgroundColor: colors.surfaceAlt,
    borderWidth: 3,
    borderColor: colors.background,
  },
  initialCircle: {alignItems: 'center', justifyContent: 'center'},
  initial: {...typography.title, fontSize: 40, color: colors.accent},
});
