import React, {useEffect, useRef} from 'react';
import {Animated, Image, StyleSheet} from 'react-native';
import {useReduceMotion} from '../hooks/useReduceMotion';

type Props = {size?: number; float?: boolean};

// The SpaceNews planet. With `float`, it drifts up and down very slowly,
// unless the phone's "reduce motion" setting is on.
export function Logo({size = 96, float = false}: Props) {
  const drift = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (!float || reduceMotion) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {toValue: -6, duration: 2200, useNativeDriver: true}),
        Animated.timing(drift, {toValue: 6, duration: 2200, useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [float, reduceMotion, drift]);

  return (
    <Animated.View style={{transform: [{translateY: drift}]}}>
      <Image
        source={require('../../assets/logo.png')}
        style={[styles.image, {width: size, height: size}]}
        accessibilityLabel="SpaceNews logo"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  image: {resizeMode: 'contain'},
});
