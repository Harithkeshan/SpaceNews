import type {ContentType} from '../features/articles/types';

export type RootStackParamList = {
  Login: {registered?: boolean} | undefined;
  Register: undefined;
  Tabs: undefined;
  Details: {type: ContentType; id: number};
};

export type TabParamList = {
  Home: undefined;
  Favourites: undefined;
  Profile: undefined;
};
