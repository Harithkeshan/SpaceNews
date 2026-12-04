import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {StoryRow} from '../src/features/articles/components/StoryRow';
import {PressableScale} from '../src/shared/components/PressableScale';
import type {FavouriteItem} from '../src/features/articles/types';

const story = (id: number, type: FavouriteItem['type'] = 'articles'): FavouriteItem => ({
  id,
  type,
  title: `Story ${id}`,
  image_url: 'https://example.com/a.jpg',
  news_site: 'NASA',
  published_at: '2026-01-01T00:00:00Z',
  summary: '',
});

async function render(items: FavouriteItem[], onOpen = jest.fn()) {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(<StoryRow items={items} onOpen={onOpen} />);
  });
  return {tree, onOpen};
}

describe('StoryRow', () => {
  it('shows every story title', async () => {
    const {tree} = await render([story(1), story(2), story(3)]);
    const json = JSON.stringify(tree.toJSON());
    expect(json).toContain('Story 1');
    expect(json).toContain('Story 2');
    expect(json).toContain('Story 3');
  });

  it('opens the story that was tapped', async () => {
    const {tree, onOpen} = await render([story(1), story(2, 'blogs')]);
    const cards = tree.root.findAllByType(PressableScale);
    expect(cards).toHaveLength(2);

    await ReactTestRenderer.act(() => {
      cards[1].props.onPress();
    });

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledWith(story(2, 'blogs'));
  });

  it('gives each card a label that says which story it opens', async () => {
    const {tree} = await render([story(7)]);
    const [card] = tree.root.findAllByType(PressableScale);
    expect(card.props.accessibilityLabel).toBe('Open Story 7');
  });
});
