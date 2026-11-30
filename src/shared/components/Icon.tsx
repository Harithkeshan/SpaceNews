import React from 'react';
import {Feather} from '@react-native-vector-icons/feather';
import {colors} from '../theme';

type Props = {
  name: React.ComponentProps<typeof Feather>['name'];
  size?: number;
  color?: string;
};

// All icons in the app come from Feather, through this one wrapper.
export function Icon({name, size = 22, color = colors.textPrimary}: Props) {
  return <Feather name={name} size={size} color={color} />;
}
