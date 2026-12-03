import React, {useRef} from 'react';
import {Animated, Pressable, PressableProps, StyleProp, ViewStyle} from 'react-native';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  /** Size while pressed, e.g. 0.97 = 3% smaller. */
  scaleTo?: number;
};

// A pressable that shrinks slightly while a finger is down.
export function PressableScale({
  style,
  children,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const animateTo = (value: number) =>
    Animated.spring(scale, {toValue: value, useNativeDriver: true, speed: 30, bounciness: 6}).start();

  return (
    <Pressable
      {...rest}
      onPressIn={e => {
        animateTo(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={e => {
        animateTo(1);
        onPressOut?.(e);
      }}>
      <Animated.View style={[style, {transform: [{scale}]}]}>{children}</Animated.View>
    </Pressable>
  );
}
