# SpaceNews 🚀

A dark, "Mission Control" styled space news reader built with React Native CLI and TypeScript.
Sign in, scroll an endless feed of Spaceflight News stories, read each story in the app, watch the next rocket launch counting down, and save favourites that survive an app restart.

> IN3210 Assignment 2 · Domain: **Space & Science** · Twist: **Infinite Scroll**

## Screenshots

| Login | Home | Infinite scroll |
|---|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Home](docs/screenshots/02-home.png) | ![Loading more stories](docs/screenshots/03-infinite-scroll.png) |

| Details with the full story | Favourites | Profile |
|---|---|---|
| ![Details](docs/screenshots/04-details.png) | ![Favourites](docs/screenshots/05-favourites.png) | ![Profile](docs/screenshots/06-profile.png) |

_Taken on a Redmi Note 12 Pro running Android 13._

## Features
- **Sign up and log in** with validation (react-hook-form + zod). The token is kept in the secure Keychain/Keystore. Accounts created in the app work straight away (see [Known limitations](#known-limitations)). Log out clears the session.
- **Home feed** with a hero story, Articles / Blogs / Reports chips, a short description on every card, skeleton loading, an error view with retry, and an empty state.
- **Infinite scroll (the twist):** pages of 10 load as you reach the bottom, a spinner shows while loading more, pull-to-refresh starts again from the top, and no story is ever shown twice.
- **Next launch countdown:** a live card with the next rocket launch (mission, provider, place, status and days/hours/minutes/seconds).
- **Details** open from a story **id** (not the whole object) and load their own data. They show the **full article text** in the app's own design, story details (source, author, dates), related stories from the same source, a share button and a favourite button.
- **In-app reader:** the original page opens inside the app when a site does not allow its text to be shown.
- **Favourites** tab, saved on the phone with AsyncStorage.
- **Profile** with your name, how long you have been "in orbit", stats about your favourites and your recently saved stories.
- A consistent design: one set of theme tokens (colours, spacing, text styles), Feather icons everywhere, the Chakra Petch font, and a drifting starfield that stays still when the phone's "reduce motion" setting is on.

**Demo login:** `emilys` / `emilyspass` (a DummyJSON demo user). You can also create your own account.

## Tech stack

| Area | Library | Where it is used |
|---|---|---|
| App | React Native 0.88 (CLI), React 19, TypeScript | everywhere |
| Navigation | React Navigation 7 (native stack + bottom tabs) | `src/navigation` |
| State and server data | Redux Toolkit + RTK Query | `src/app`, `*Slice.ts`, `*Api.ts` |
| Forms and validation | react-hook-form + zod | `features/auth` |
| Secure storage | react-native-keychain (Android Keystore) | token and local accounts |
| Local storage | AsyncStorage | favourites |
| Password hashing | @noble/hashes (PBKDF2 with a salt) | local accounts |
| Icons and font | Feather icons, Chakra Petch | `shared/components/Icon.tsx`, `shared/theme` |
| Article text | @mozilla/readability + linkedom | `features/articles/fullText.ts` |
| In-app web page | react-native-webview | `ReaderScreen` |
| Tests | Jest + React Native Testing Library | `__tests__` |
| Code quality | ESLint, Prettier, `tsc` | `npm run lint`, `npx tsc --noEmit` |

## APIs

| Purpose | API | Why |
|---|---|---|
| Stories | [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/docs/) | Suggested in the brief, no key, paging with `limit`/`offset`, three endpoints (articles, blogs, reports) and a `news_site` filter |
| Login | [DummyJSON](https://dummyjson.com/docs/auth) | Required by the brief. Returns a real access token and a user profile |
| Next launch | [Launch Library 2](https://ll.thespacedevs.com/docs/) | Free, no key, gives upcoming launches with exact times |
| Full article text | The story's own page on the publisher's website | The news API only has a short summary (see [Full story text](#full-story-text)) |

## Setup

You need **Node 22.11 or newer**, a **JDK 17 or newer** (built here with JDK 24), the **Android SDK** (the first build downloads the NDK, which is large), and an Android phone with USB debugging turned on, or an emulator. The steps are the same on Windows, macOS and Linux (use `./gradlew` instead of `.\gradlew.bat` outside Windows).

```bash
npm install
npx react-native start          # terminal 1: Metro, the JavaScript server
npx react-native run-android    # terminal 2: builds and installs the debug app
```

A **debug** build loads its JavaScript from Metro, so the phone must be connected to the computer. For an app that works on its own:

```bash
cd android
.\gradlew.bat app:assembleRelease
adb install -r app\build\outputs\apk\release\app-release.apk
```

The release app has the JavaScript inside it. It is signed with the debug key, which is fine for a personal phone but not for the Play Store.

Other commands: `npm test`, `npm run lint`, `npx tsc --noEmit`.

## Architecture

```
src/
  app/            Redux store and typed hooks
  navigation/     root stack (login/register, tabs, Details, Reader) with typed route params
  features/
    articles/     stories: API, Home and Details screens, full story text, reader, cards
    auth/         login and sign up, validation, token storage, local accounts, Profile
    favourites/   slice, AsyncStorage persistence, Favourites screen
    launches/     next-launch API and countdown card
  shared/         theme tokens, reusable components, hooks, formatting
test-utils/       render helper with a real store, a fake network, an in-memory Keychain
__tests__/        34 test files
```

The layers are kept apart so each can be tested alone:

```
Screen / component  ->  hook (RTK Query or Redux)  ->  API file or storage file
(draws, handles taps)   (caches, state)               (talks to the network or the phone)
```

- Screens never call `fetch` directly. Network code lives in `*Api.ts` files and storage code in `*Storage.ts` files.
- Logic that does not need React (merging pages, countdown maths, ranking, extracting article text) is in plain functions with their own unit tests.
- Navigation params are typed in `navigation/types.ts`. Details receives only `{type, id}`, so it always loads its own data.

### State management

| Data | Where it lives | Kept after a restart? |
|---|---|---|
| Stories, details, related stories, next launch, full text | RTK Query caches (`articlesApi`, `launchesApi`, `fullTextApi`) | No, in memory only |
| Signed-in user and status | `auth` slice with async thunks (`login`, `register`, `logout`, `restoreSession`) | The token is, in the Keychain |
| Favourites | `favourites` slice, saved by a store subscription | Yes, in AsyncStorage |
| Accounts created in the app | Keychain (salted PBKDF2 hashes) | Yes |
| Which chip is selected, which page offset | Component state in Home | No |

### How infinite scroll works

- RTK Query keeps **one cache entry per content type**. Each new page is merged into it with `mergeUnique`, which skips any id that is already there, so a story can never appear twice even if a new story shifts the list.
- When the end of the list is reached, Home asks for the next page with `offset = number of stories already loaded`. It does nothing while a request is running or when the API says there is no next page.
- While the next page loads, a spinner shows at the bottom.
- **Pull to refresh** asks for offset 0, which replaces the whole cache entry, so the list starts again from the newest stories.
- The first story is shown as the big hero card and the list starts at the second one, so the hero is never repeated.

### Full story text

The news API only gives a summary of about 300 characters. To let people read a story in the app, the app downloads the story's own web page and pulls out the article, like a browser's reader mode: Mozilla Readability on a linkedom document, turned into headings, paragraphs, quotes and bullets.

- Menus, ads and footers are left out. A page with too little text, or a bot-check page, is treated as "no article".
- It only reads the page. The text stays in memory for five minutes and is **never saved** on the phone. The publisher is named with every story and the original page is one tap away.
- In a test of 40 recent stories, **29 (73%)** gave real text (about 450 to 600 words each). Some publishers refuse requests that do not come from a normal browser. **The app does not try to get around that.** For those stories it explains what happened and opens the original page in the in-app reader.
- Each story is about 0.25 to 0.7 MB of page text.

## Testing

```bash
npm test                         # all tests
npm run lint                     # ESLint
npx tsc --noEmit                 # TypeScript
npx jest --coverage --collectCoverageFrom='src/**/*.{ts,tsx}'
```

- **34 test files, 227 tests**, all passing in about 13 seconds. `tsc` and ESLint report 0 errors and 0 warnings.
- **Coverage of all source files:** 92% of statements, 86% of branches, 90% of functions, 93% of lines.
- **Unit tests** check the pure logic: validation rules, the reducers, favourites storage, token storage, page merging, countdown maths, article text extraction, link safety and local accounts.
- **86 component tests** use React Native Testing Library and work like a user: they type, tap, scroll and read what is on screen. They cover the cards, Login, Sign up (including signing up and then logging in), Home (loading, error and retry, empty, infinite scroll without repeats, pull to refresh, filter chips), Favourites, Profile, Details, the in-app reader, the next-launch card, and the real navigators (sign-in flow, tabs, Home to Details and back).
- `test-utils/` has a fake network that answers each request by its address, so tests never reach the real internet, and an in-memory Keychain so tests can sign up and then log in.

## Key decisions

**1. RTK Query for the stories, thunks for login.**
The stories, the story details and the next launch all come from an API, so I needed caching, loading and error states and a way to retry. RTK Query gives me all of that without writing it by hand. I used plain thunks only for login, sign up and logout, because those are actions and not data that should be cached. For the feed I keep one cache entry per kind of story (articles, blogs, reports) and merge each new page into it.

**2. Infinite scroll without duplicates.**
My twist is infinite scroll, and the main problem is the same story showing twice, for example when a new story is published and the pages shift. Every new page goes through `mergeUnique`, which drops any id that is already in the list. The first story is the big hero card and the list under it starts from the second story, so the hero is never repeated. Pull to refresh asks for offset 0, which replaces the whole list.

**3. Details only gets `{type, id}`.**
The brief says Details must receive an id and not the whole object. I also pass the type, because articles, blogs and reports each count their ids from 1, so an id alone could open the wrong story. Because Details loads its own data, it also works when it is opened from Favourites, from the Profile tab or from "More from this source".

**4. The token goes in the Keychain, favourites go in AsyncStorage.**
The login token is sensitive, so it is kept in the Android Keystore through react-native-keychain. Favourites are not secret, they only need to survive a restart, so AsyncStorage is enough. I save a small copy of each favourite (title, picture, source, date, summary), so the Favourites tab can draw itself straight away.

**5. Accounts made in the app are saved on the phone.**
I wanted to create an account and then log in with it. The demo server accepts the sign-up but forgets the user, so a new account could never log in, and that felt broken. Now the app also saves the account on the phone. The password is stored as a salted hash, never as plain text, and login checks the phone first and then asks DummyJSON. The price is that such an account only works on that one phone.

**6. Reading the article inside the app.**
The news API only gives about 300 characters, and I wanted to read the real story in the app, not just open a website. So the app reads the story's web page and shows only the article text, like the reader mode of a browser. It does not save the text, it always names the publisher and links to the original page. Some sites refuse apps. I tested 40 stories and 29 worked, and the app does not try to get around the sites that refuse. For those it explains what happened and opens the original page in the in-app reader.

**7. Component tests with Testing Library for the bonus.**
A dark mode toggle would mean making a whole second light theme for an app that is dark on purpose. The Reanimated option needs a big download and a native rebuild, and my internet data was low. Component tests did not change how the app looks, and they test the app the way a person uses it. They also found a real bug in the Favourites tab, which I then fixed.

## Known limitations
- **New accounts exist only on the phone where they were created.** DummyJSON accepts `POST /users/add` but does not keep the user, so the app also saves the account on the device (in the Keychain, with a salted hash of the password). It will not work on another phone. The session token of such an account is made by the app, not by a server. Creating an account with the same username as a demo user (for example `emilys`) hides that demo login on that phone.
- **The next-launch API allows about 15 requests an hour,** so the answer is kept for ten minutes. If the limit is reached, the card says it could not load and offers a retry.
- **Full story text works for about 7 in 10 stories.** Sites that block apps show an explanation and the original page instead.
- **Android only.** It was built and tested on one phone (Redmi Note 12 Pro, Android 13). Other screen sizes and iOS were not tested, and the font files are only set up for Android.
- The release APK is signed with the debug key.
- The app is dark only. Favourites show offline, but opening a story needs the internet.

## Use of AI
This project was built with an AI coding assistant. [AI_USAGE.md](AI_USAGE.md) says what it was used for, what was checked, and where its output was corrected.

## Credits and licences
- Stories: [Spaceflight News API](https://spaceflightnewsapi.net/). Story text belongs to each publisher.
- Login: [DummyJSON](https://dummyjson.com/). Launches: [The Space Devs, Launch Library 2](https://thespacedevs.com/).
- Font: [Chakra Petch](https://github.com/m4rc1e/Chakra-Petch), SIL Open Font License 1.1 (the licence text is in `android/app/src/main/assets/fonts/`).
- Libraries: React Native, React Navigation, Redux Toolkit, react-hook-form, zod, react-native-keychain, react-native-webview, Feather icons and Testing Library are MIT licensed. @noble/hashes is MIT, linkedom is ISC and @mozilla/readability is Apache-2.0.
