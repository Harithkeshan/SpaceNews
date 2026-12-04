import React from 'react';
import {StyleSheet, View} from 'react-native';

type Props = {
  /** How many thin layers make up the fade. More layers = smoother. */
  layers?: number;
  /** How dark the very bottom gets, from 0 (clear) to 1 (solid). */
  strength?: number;
};

// theme.colors.background (#0B1020) as r, g, b
const BACKGROUND_RGB = '11, 16, 32';

// Opacity of one layer so that `layers` of them stacked reach `strength`.
export function layerOpacity(layers: number, strength: number): number {
  return 1 - Math.pow(1 - strength, 1 / layers);
}

// Darkens the bottom of whatever is behind it, like a gradient, without any
// extra package. Each layer starts a little lower than the one before, so the
// bottom is covered by every layer and the top by only the first.
export function FadeToDark({layers = 28, strength = 0.95}: Props) {
  const alpha = layerOpacity(layers, strength);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({length: layers}, (_, i) => (
        <View
          key={i}
          style={[
            styles.layer,
            {
              top: `${(i / layers) * 100}%`,
              backgroundColor: `rgba(${BACKGROUND_RGB}, ${alpha})`,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {position: 'absolute', left: 0, right: 0, bottom: 0},
});
