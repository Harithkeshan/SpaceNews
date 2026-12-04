import type {ContentType} from '../features/articles/types';

export type RootStackParamList = {
  Login: {registered?: boolean} | undefined;
  Register: undefined;
  Tabs: undefined;
  Details: {type: ContentType; id: number};
  Reader: {url: string; title: string};
};

export type TabParamList = {
  Home: undefined;
  Favourites: undefined;
  Profile: undefined;
};
