import React, {useEffect, useRef, useState} from 'react';
import {BackHandler, Linking, Pressable, StyleSheet, Text, View} from 'react-native';
import {WebView, WebViewNavigation} from 'react-native-webview';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {hostOf, isWebUrl, progressPercent} from '../reader';
import {Button} from '../../../shared/components/Button';
import {Icon} from '../../../shared/components/Icon';
import {ErrorView} from '../../../shared/components/StateViews';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Reader'>;

// Shows the publisher's full article inside the app.
export function ReaderScreen({route, navigation}: Props) {
  const {url, title} = route.params;
  const insets = useSafeAreaInsets();
  const webRef = useRef<WebView<object>>(null);
  const [progress, setProgress] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  // WebView's own types default to `WebView<undefined>`, which TypeScript turns
  // into an unusable props type. Naming the type as `object` avoids that.
  // Changing the key makes WebView load the page again from scratch.
  const [attempt, setAttempt] = useState(0);

  // On Android the back button first goes back inside the page.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) {
        webRef.current?.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  const retry = () => {
    setFailed(false);
    setProgress(0);
    setAttempt(n => n + 1);
  };

  const loading = progress > 0 && progress < 1 && !failed;

  return (
    <View style={[styles.screen, {paddingTop: insets.top}]}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close the article"
          onPress={() => navigation.goBack()}
          style={styles.round}>
          <Icon name="arrow-left" />
        </Pressable>
        <View style={styles.titles}>
          <Text style={styles.site} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.host} numberOfLines={1}>
            {hostOf(url) ?? url}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reload the page"
          onPress={retry}
          style={styles.round}>
          <Icon name="refresh-cw" size={20} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open in the browser"
          onPress={() => Linking.openURL(url)}
          style={styles.round}>
          <Icon name="external-link" size={20} />
        </Pressable>
      </View>

      <View style={styles.track}>
        {loading && (
          <View
            testID="reader-progress"
            style={[styles.bar, {width: `${progressPercent(progress)}%`}]}
          />
        )}
      </View>

      {failed ? (
        <View style={styles.failed}>
          <ErrorView
            message="Couldn't open this page. Check your connection and try again."
            onRetry={retry}
          />
          <View style={styles.browserButton}>
            <Button
              title="Open in the browser"
              variant="ghost"
              onPress={() => Linking.openURL(url)}
            />
          </View>
        </View>
      ) : (
        <WebView<object>
          key={attempt}
          ref={webRef}
          testID="reader-webview"
          source={{uri: url}}
          style={styles.web}
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          onLoadProgress={e => setProgress(e.nativeEvent.progress)}
          onNavigationStateChange={(nav: WebViewNavigation) =>
            setCanGoBack(nav.canGoBack)
          }
          onShouldStartLoadWithRequest={request => isWebUrl(request.url)}
          onError={() => setFailed(true)}
          onHttpError={e => {
            if (e.nativeEvent.statusCode >= 400) {
              setFailed(true);
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  round: {
    width: sizes.minTouch,
    height: sizes.minTouch,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {flex: 1},
  site: {...typography.cardTitle, color: colors.textPrimary},
  host: {...typography.caption, color: colors.textSecondary},
  track: {height: 3, backgroundColor: colors.surface},
  bar: {height: 3, backgroundColor: colors.accent},
  web: {flex: 1, backgroundColor: colors.background},
  failed: {flex: 1, justifyContent: 'center', padding: spacing.lg},
  browserButton: {paddingHorizontal: spacing.xxl},
});
