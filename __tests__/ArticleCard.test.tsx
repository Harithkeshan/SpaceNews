import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {ArticleCard} from '../src/features/articles/components/ArticleCard';
import {HeroCard} from '../src/features/articles/components/HeroCard';
import type {FavouriteItem} from '../src/features/articles/types';

const item: FavouriteItem = {
  id: 1,
  type: 'articles',
  title: 'Webb spots a distant galaxy',
  image_url: 'https://example.com/a.jpg',
  news_site: 'NASA',
  published_at: '2026-01-01T00:00:00Z',
  summary: 'The telescope found a galaxy that formed early in the universe.',
};

async function render(element: React.ReactElement) {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(element);
  });
  return tree;
}

const card = (overrides: Partial<FavouriteItem> = {}) => (
  <ArticleCard
    item={{...item, ...overrides}}
    isFavourite={false}
    onPress={jest.fn()}
    onToggleFavourite={jest.fn()}
  />
);

test('ArticleCard shows the title, source and heart button', async () => {
  const json = JSON.stringify((await render(card())).toJSON());
  expect(json).toContain('Webb spots a distant galaxy');
  expect(json).toContain('NASA');
  expect(json).toContain('Add to favourites');
});

test('ArticleCard shows the description under the title', async () => {
  const tree = await render(card());
  const summary = tree.root.findByProps({testID: 'card-summary-1'});
  expect(summary.props.children).toBe(
    'The telescope found a galaxy that formed early in the universe.',
  );
  expect(summary.props.numberOfLines).toBe(2);
});

test('ArticleCard tidies messy text and hides an empty description', async () => {
  const messy = await render(card({summary: '  Two\n\nlines   of text  '}));
  expect(messy.root.findByProps({testID: 'card-summary-1'}).props.children).toBe(
    'Two lines of text',
  );

  const empty = await render(card({summary: '   '}));
  expect(empty.root.findAllByProps({testID: 'card-summary-1'})).toHaveLength(0);
});

test('HeroCard shows the description and hides it when empty', async () => {
  const hero = (summary: string) => (
    <HeroCard
      item={{...item, summary}}
      isFavourite={false}
      onPress={jest.fn()}
      onToggleFavourite={jest.fn()}
    />
  );

  const withText = await render(hero('A short description.'));
  expect(withText.root.findByProps({testID: 'hero-summary'}).props.children).toBe(
    'A short description.',
  );

  const withoutText = await render(hero(''));
  expect(withoutText.root.findAllByProps({testID: 'hero-summary'})).toHaveLength(0);
});
