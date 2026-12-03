import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import {AccessibilityInfo, Text} from 'react-native';
import {useReduceMotion} from '../src/shared/hooks/useReduceMotion';

function Probe() {
  return <Text>{useReduceMotion() ? 'reduced' : 'full'}</Text>;
}

const textOf = (renderer: ReactTestRenderer.ReactTestRenderer) =>
  renderer.root.findByType(Text).props.children;

describe('useReduceMotion', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('reports the phone setting when the screen opens', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockReturnValue({remove: jest.fn()} as never);

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<Probe />);
    });

    expect(textOf(renderer)).toBe('reduced');
    await act(async () => renderer.unmount());
  });

  it('follows the setting when the user changes it while the app is open', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    let listener: (enabled: boolean) => void = () => undefined;
    const remove = jest.fn();
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
      _event: string,
      handler: (enabled: boolean) => void,
    ) => {
      listener = handler;
      return {remove};
    }) as never);

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = ReactTestRenderer.create(<Probe />);
    });
    expect(textOf(renderer)).toBe('full');

    await act(async () => listener(true));
    expect(textOf(renderer)).toBe('reduced');

    await act(async () => renderer.unmount());
    expect(remove).toHaveBeenCalled();
  });
});
