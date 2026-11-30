# SpaceNews 🚀

A dark, "Mission Control" styled space news reader built with React Native CLI and TypeScript.
Sign in, scroll an endless feed of Spaceflight News stories, open details, and save favourites that survive an app restart.

> IN3210 Assignment 2 · Domain: **Space & Science** · Twist: **Infinite Scroll**

## Screenshots
_Add 3–4 screenshots here (Login, Home, Details, Favourites) before submitting._

## Features
- Login and Register with validation (react-hook-form + zod), token stored in the secure Keychain/Keystore
- Home feed with a hero card, Articles / Blogs / Reports chips, skeleton loading, error with retry, and empty states
- **Infinite scroll:** pages of 10 load as you reach the bottom, a spinner shows while loading more, pull-to-refresh reloads from the top, and no item is ever shown twice
- Details screen that loads the full item by `{type, id}` with an animated ❤ favourite toggle
- Favourites tab, persisted on the device
- Profile tab with log out

## Tech stack
React Native CLI 0.88 · TypeScript · React Navigation (stack + tabs) · Redux Toolkit + RTK Query · react-native-keychain · AsyncStorage · Feather icons · Jest · ESLint

## APIs
| Purpose | API | Why |
|---|---|---|
| Content | [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/docs/) | Suggested in the brief, no key, supports `limit`/`offset` paging, three endpoints (articles, blogs, reports) |
| Auth | [DummyJSON](https://dummyjson.com/docs/auth) | Returns a real access token and user profile |

## Setup
```bash
npm install
npx react-native start        # terminal 1
npx react-native run-android  # terminal 2 (phone with USB debugging, or an emulator)
```
Demo login: `emilys` / `emilyspass`.

Other commands: `npm test`, `npm run lint`, `npx tsc --noEmit`.

## Architecture
```
src/
  app/          store + typed hooks
  navigation/   root stack, bottom tabs, typed params
  features/
    auth/       screens, authApi, authSlice, tokenStorage (Keychain), validation (zod)
    articles/   screens, components, articlesApi (RTK Query), utils
    favourites/ screen, slice, storage (AsyncStorage)
  shared/       theme tokens, Button, TextField, Icon, Skeleton, state views
```
UI → Redux/RTK Query → API/storage. Screens never call `fetch` directly.

## Key decisions
> Rewrite these in your own words before submitting; the brief asks for your own voice.

1. **RTK Query with a merged cache for infinite scroll.** One cache entry per content type; each new page is merged in with `mergeUnique`, which drops ids already present. Offset 0 replaces the list, which is how pull-to-refresh works.
2. **Hero card is item 1 of the feed.** The list below starts at item 2, so the featured story can never be duplicated.
3. **Route params are `{type, id}`.** Articles, blogs and reports each have their own id numbers, so an id alone could open the wrong item.
4. **Favourites store a small snapshot** (title, image, site, date, summary) so the tab renders instantly and works without refetching.
5. **Keychain for the token, AsyncStorage for favourites.** The token is sensitive; favourites are not.
6. **Built-in `Animated` for the heart.** Avoids the extra native setup that Reanimated needs.

## Known limitations
- DummyJSON does not save new users, so a newly registered account cannot log in. The app says so after sign-up.
- Free APIs can be slow or rate-limited; errors show a retry button.
