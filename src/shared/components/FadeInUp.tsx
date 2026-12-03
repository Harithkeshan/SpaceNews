import React, {useEffect, useRef} from 'react';
import {Animated, Easing} from 'react-native';

// Ids that already played their entrance, so scrolling back to an item (the
// list unloads and reloads rows) does not replay it.
const played = new Set<string>();

type Props = {
  id: string;
  /** Position in the list, used to stagger the first few items. */
  index?: number;
  children: React.ReactNode;
};

// Fades its child in while sliding it up a little.
export function FadeInUp({id, index = 0, children}: Props) {
  const alreadyPlayed = played.has(id);
  const progress = useRef(new Animated.Value(alreadyPlayed ? 1 : 0)).current;

  useEffect(() => {
    if (alreadyPlayed) {
      return;
    }
    played.add(id);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 350,
      delay: (index % 10 > 6 ? 6 : index % 10) * 60,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [alreadyPlayed, id, index, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [
          {translateY: progress.interpolate({inputRange: [0, 1], outputRange: [16, 0]})},
        ],
      }}>
      {children}
    </Animated.View>
  );
}
