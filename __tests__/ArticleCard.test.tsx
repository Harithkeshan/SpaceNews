import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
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

const setup = (overrides: Partial<FavouriteItem> = {}, isFavourite = false) => {
  const onPress = jest.fn();
  const onToggleFavourite = jest.fn();
  render(
    <ArticleCard
      item={{...item, ...overrides}}
      isFavourite={isFavourite}
      onPress={onPress}
      onToggleFavourite={onToggleFavourite}
    />,
  );
  return {onPress, onToggleFavourite};
};

describe('ArticleCard', () => {
  it('shows the title, the source and a description', () => {
    setup();
    expect(screen.getByText('Webb spots a distant galaxy')).toBeOnTheScreen();
    expect(screen.getByText('NASA')).toBeOnTheScreen();
    expect(
      screen.getByText('The telescope found a galaxy that formed early in the universe.'),
    ).toBeOnTheScreen();
  });

  it('tidies messy description text and hides an empty one', () => {
    const {unmount} = render(
      <ArticleCard
        item={{...item, summary: '  Two\n\nlines   of text  '}}
        isFavourite={false}
        onPress={jest.fn()}
        onToggleFavourite={jest.fn()}
      />,
    );
    expect(screen.getByTestId('card-summary-1')).toHaveTextContent('Two lines of text');
    unmount();

    setup({summary: '   '});
    expect(screen.queryByTestId('card-summary-1')).not.toBeOnTheScreen();
  });

  it('opens the story when the card is tapped', () => {
    const {onPress, onToggleFavourite} = setup();
    fireEvent.press(screen.getByTestId('card-1'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onToggleFavourite).not.toHaveBeenCalled();
  });

  it('saves the story with the heart without opening it', () => {
    const {onPress, onToggleFavourite} = setup();
    fireEvent.press(screen.getByLabelText('Add to favourites'));
    expect(onToggleFavourite).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('offers to remove a story that is already a favourite', () => {
    setup({}, true);
    expect(screen.getByLabelText('Remove from favourites')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Add to favourites')).not.toBeOnTheScreen();
  });
});

describe('HeroCard', () => {
  const hero = (summary: string) => {
    const onPress = jest.fn();
    render(
      <HeroCard
        item={{...item, summary}}
        isFavourite={false}
        onPress={onPress}
        onToggleFavourite={jest.fn()}
      />,
    );
    return {onPress};
  };

  it('shows the source in capitals, the title and the description', () => {
    hero('A short description.');
    expect(screen.getByText(/LATEST · NASA/)).toBeOnTheScreen();
    expect(screen.getByText('Webb spots a distant galaxy')).toBeOnTheScreen();
    expect(screen.getByTestId('hero-summary')).toHaveTextContent('A short description.');
  });

  it('hides the description when there is none', () => {
    hero('');
    expect(screen.queryByTestId('hero-summary')).not.toBeOnTheScreen();
  });

  it('opens the story when tapped', () => {
    const {onPress} = hero('x');
    fireEvent.press(screen.getByTestId('hero-card'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
