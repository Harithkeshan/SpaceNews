import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {ArticleCard} from '../src/features/articles/components/ArticleCard';
import type {FavouriteItem} from '../src/features/articles/types';

const item: FavouriteItem = {
  id: 1,
  type: 'articles',
  title: 'Webb spots a distant galaxy',
  image_url: 'https://example.com/a.jpg',
  news_site: 'NASA',
  published_at: '2026-01-01T00:00:00Z',
  summary: 's',
};

test('ArticleCard shows the title, source and heart button', async () => {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <ArticleCard item={item} isFavourite={false} onPress={jest.fn()} onToggleFavourite={jest.fn()} />,
    );
  });
  const json = JSON.stringify(tree.toJSON());
  expect(json).toContain('Webb spots a distant galaxy');
  expect(json).toContain('NASA');
  expect(json).toContain('Add to favourites');
});
