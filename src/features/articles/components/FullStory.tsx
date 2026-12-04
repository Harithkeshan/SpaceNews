import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useGetFullStoryQuery, FullTextFailure} from '../fullTextApi';
import {StoryBlock, dropLeadDuplicate, readingMinutes} from '../fullText';
import {hostOf} from '../reader';
import {Button} from '../../../shared/components/Button';
import {Icon} from '../../../shared/components/Icon';
import {colors, radius, spacing, typography} from '../../../shared/theme';

type Props = {
  /** The story's address on the publisher's website. */
  url: string;
  /** The API summary, so the same opening is not shown twice. */
  summary: string;
  /** Opens the original page in the in-app browser. */
  onOpenOriginal: () => void;
};

export function unavailableMessage(kind: FullTextFailure, host: string): string {
  switch (kind) {
    case 'blocked':
      return `${host} does not let other apps show its stories.`;
    case 'not-article':
      return 'This page has no readable article text. It may be a video or a gallery.';
    default:
      return "Couldn't load the full story. Check your connection and try again.";
  }
}

function Block({block}: {block: StoryBlock}) {
  switch (block.kind) {
    case 'heading':
      return <Text style={styles.heading}>{block.text}</Text>;
    case 'quote':
      return (
        <View style={styles.quote}>
          <Text style={styles.quoteText}>{block.text}</Text>
        </View>
      );
    case 'bullet':
      return (
        <View style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{block.text}</Text>
        </View>
      );
    default:
      return <Text style={styles.paragraph}>{block.text}</Text>;
  }
}

function Skeleton() {
  return (
    <View style={styles.wrap} testID="story-loading">
      <Text style={styles.kicker}>FULL STORY</Text>
      {[100, 96, 100, 88, 100, 72].map((width, i) => (
        <View key={i} style={[styles.line, {width: `${width}%`}]} />
      ))}
      <Text style={styles.meta}>Loading the full story…</Text>
    </View>
  );
}

// The story's text, read from the publisher's page, shown in the app's own
// design. When that is not possible it says why and offers the original page.
export function FullStory({url, summary, onOpenOriginal}: Props) {
  const {data, error, isLoading, refetch} = useGetFullStoryQuery(url);
  const host = hostOf(url) ?? 'The publisher';
  const blocks = useMemo(
    () => (data ? dropLeadDuplicate(data.blocks, summary) : []),
    [data, summary],
  );

  if (isLoading) {
    return <Skeleton />;
  }

  if (!data) {
    const kind: FullTextFailure =
      error && 'kind' in error ? error.kind : 'failed';
    return (
      <View style={[styles.wrap, styles.unavailable]} testID="story-unavailable">
        <View style={styles.unavailableRow}>
          <Icon name="alert-circle" size={20} color={colors.textSecondary} />
          <Text style={styles.unavailableText}>{unavailableMessage(kind, host)}</Text>
        </View>
        {kind === 'failed' && (
          <Button title="Try again" variant="ghost" onPress={refetch} />
        )}
        <Button title="Open original page" onPress={onOpenOriginal} />
      </View>
    );
  }

  return (
    <View style={styles.wrap} testID="story-text">
      <View style={styles.headRow}>
        <Text style={styles.kicker}>FULL STORY</Text>
        <Text style={styles.meta}>{readingMinutes(data.words)} min read</Text>
      </View>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
      <View style={styles.footer}>
        <Text style={styles.credit}>
          {`Text from ${host}, shown here for reading. All rights belong to the publisher.`}
        </Text>
        <Button title="Open original page" variant="ghost" onPress={onOpenOriginal} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {gap: spacing.lg},
  headRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  kicker: {...typography.caption, color: colors.accent, letterSpacing: 1},
  meta: {...typography.caption, color: colors.textSecondary},
  heading: {...typography.heading, color: colors.textPrimary, marginTop: spacing.sm},
  paragraph: {...typography.reading, color: colors.textPrimary},
  quote: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    paddingLeft: spacing.lg,
  },
  quoteText: {...typography.reading, color: colors.textSecondary},
  bullet: {flexDirection: 'row', gap: spacing.sm},
  bulletDot: {...typography.reading, color: colors.accent},
  bulletText: {...typography.reading, color: colors.textPrimary, flex: 1},
  line: {height: 14, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt},
  footer: {gap: spacing.md, marginTop: spacing.sm},
  credit: {...typography.caption, color: colors.textSecondary},
  unavailable: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
  },
  unavailableRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.md},
  unavailableText: {...typography.body, color: colors.textSecondary, flex: 1},
});
