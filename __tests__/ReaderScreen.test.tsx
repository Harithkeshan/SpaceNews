import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import {Linking} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ReaderScreen} from '../src/features/articles/screens/ReaderScreen';

// The real WebView is native, so a plain View stands in. It keeps every prop
// the screen gives it, which lets the tests call the same callbacks WebView would.
jest.mock('react-native-webview', () => {
  const {View} = require('react-native');
  return {WebView: (props: object) => <View {...props} />};
});

const URL = 'https://www.nasa.gov/news/storm';
const goBack = jest.fn();

async function render() {
  const route = {key: 'r', name: 'Reader', params: {url: URL, title: 'NASA'}};
  const navigation = {goBack};
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(() => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: {x: 0, y: 0, width: 360, height: 640},
          insets: {top: 0, left: 0, right: 0, bottom: 0},
        }}>
        <ReaderScreen route={route as never} navigation={navigation as never} />
      </SafeAreaProvider>,
    );
  });
  return tree;
}

const web = (tree: ReactTestRenderer.ReactTestRenderer) =>
  tree.root.findByProps({testID: 'reader-webview'});

// `deep: false` counts the screen's WebView once, not every View inside the stand-in.
const webCount = (tree: ReactTestRenderer.ReactTestRenderer) =>
  tree.root.findAllByProps({testID: 'reader-webview'}, {deep: false}).length;

describe('ReaderScreen', () => {
  beforeEach(() => {
    goBack.mockClear();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(true as never);
  });
  afterEach(() => jest.restoreAllMocks());

  it('loads the article address and shows the site and host in the top bar', async () => {
    const tree = await render();
    expect(web(tree).props.source).toEqual({uri: URL});
    const json = JSON.stringify(tree.toJSON());
    expect(json).toContain('NASA');
    expect(json).toContain('www.nasa.gov');
  });

  it('shows a loading bar while the page loads and hides it when done', async () => {
    const tree = await render();
    expect(tree.root.findAllByProps({testID: 'reader-progress'})).toHaveLength(0);

    await act(() => web(tree).props.onLoadProgress({nativeEvent: {progress: 0.5}}));
    const bar = tree.root.findByProps({testID: 'reader-progress'});
    expect(JSON.stringify(bar.props.style)).toContain('"width":"50%"');

    await act(() => web(tree).props.onLoadProgress({nativeEvent: {progress: 1}}));
    expect(tree.root.findAllByProps({testID: 'reader-progress'})).toHaveLength(0);
  });

  it('only lets normal web links load inside the reader', async () => {
    const tree = await render();
    const allow = web(tree).props.onShouldStartLoadWithRequest;
    expect(allow({url: 'https://www.nasa.gov/other'})).toBe(true);
    expect(allow({url: 'intent://open#Intent;end'})).toBe(false);
    expect(allow({url: 'market://details?id=x'})).toBe(false);
  });

  it('shows an error with Retry when the page fails, and tries again', async () => {
    const tree = await render();
    await act(() => web(tree).props.onError());

    expect(webCount(tree)).toBe(0);
    expect(JSON.stringify(tree.toJSON())).toContain("Couldn't open this page");

    // The error view's button is the shared Button with the title "Retry".
    const [retry] = tree.root.findAllByProps({title: 'Retry'}, {deep: false});
    await act(() => retry.props.onPress());

    expect(webCount(tree)).toBe(1);
    expect(JSON.stringify(tree.toJSON())).not.toContain("Couldn't open this page");
  });

  it('treats a server error page (404 and up) as a failure but not a redirect', async () => {
    const tree = await render();
    await act(() => web(tree).props.onHttpError({nativeEvent: {statusCode: 301}}));
    expect(webCount(tree)).toBe(1);

    await act(() => web(tree).props.onHttpError({nativeEvent: {statusCode: 404}}));
    expect(webCount(tree)).toBe(0);
  });

  it('closes with the back arrow and opens the browser from the top bar', async () => {
    const tree = await render();
    const button = (label: string) =>
      tree.root.find(n => n.props.accessibilityLabel === label && !!n.props.onPress);

    await act(() => button('Close the article').props.onPress());
    expect(goBack).toHaveBeenCalledTimes(1);

    await act(() => button('Open in the browser').props.onPress());
    expect(Linking.openURL).toHaveBeenCalledWith(URL);
  });
});
