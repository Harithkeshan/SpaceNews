export type ContentType = 'articles' | 'blogs' | 'reports';

export const CONTENT_TYPES: {key: ContentType; label: string}[] = [
  {key: 'articles', label: 'Articles'},
  {key: 'blogs', label: 'Blogs'},
  {key: 'reports', label: 'Reports'},
];

export type Article = {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at?: string;
  authors?: {name: string}[];
  featured?: boolean;
  launches?: unknown[];
};

export type ArticlePage = {
  count: number;
  next: string | null;
  results: Article[];
};

// What we persist for a favourite: enough to render a card offline.
export type FavouriteItem = Pick<
  Article,
  'id' | 'title' | 'image_url' | 'news_site' | 'published_at' | 'summary'
> & {type: ContentType};

export const favouriteKey = (type: ContentType, id: number) => `${type}:${id}`;
