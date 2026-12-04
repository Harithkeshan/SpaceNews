# AI Usage

## Tool
Claude (by Anthropic), used through Claude Code inside VS Code. It could read the project, run commands, edit files and make Git commits on this computer. Every change was made in a branch and merged through a pull request, so the history shows what it did (see the pull requests on GitHub).

## What AI helped with
- **Planning:** reading the assignment brief, choosing the Space News idea, the folder structure and the order of work.
- **Writing code:** the screens, the Redux and RTK Query code, authentication, local accounts, the next-launch card, the full story text, the in-app reader, the Profile tab and the animations.
- **Writing tests:** the Jest unit tests and the React Native Testing Library component tests.
- **Fixing the Android build:** a half-downloaded NDK, stray Gradle processes, Metro's port, the phone blocking installs, and building a release app that works without the computer.
- **Design help:** the app icon and logo (drawn with a Python script), a side-by-side comparison of four fonts on the app's real colours, and ideas for making the screens less plain.
- **Research:** checking what the news API really returns, how the launch API behaves, and how many publisher pages the text extraction can read (29 of 40 in a test).
- **Git:** feature branches, commit messages and pull requests.
- **Documentation:** the structure and the factual parts of the README.

## Decisions I made while directing it
- I asked for the Profile tab to be redesigned because it looked empty, and I had the crew-rank idea removed after seeing it.
- I rejected the default system font and chose Chakra Petch from four options.
- I asked for accounts created in the app to be able to log in, instead of leaving the DummyJSON limitation.
- When the Details page felt short, I said I wanted the article text itself in the app, not a web page. That changed what was built.
- I chose to finish the bonus with component tests instead of a dark mode toggle or Reanimated.

## What I checked myself
- I ran every version on my own Android phone (a Redmi Note 12 Pro), first over USB and later as a release app that works without the computer. I logged in, browsed the feed and opened stories.
- When something looked wrong I told the AI, usually with a screenshot from my phone.
- I decided when things went to GitHub. The AI asked before each push and merge, and I said yes or no myself.
- I checked the app against the assignment PDF and had the AI list what was still missing, and then we fixed those things first.
- I asked who would show as the author of the commits. I chose to have the AI's name taken out of them, so they show me, because I am responsible for the code. This file is where the AI help is written down.

## Where I corrected or changed its output, and why

### 1. The Details page had too little to read
When I opened a story I only got about ten lines, the same short text as the card, and then a button to read the full article. I told the AI I needed more content on that page, because reading more is the whole reason to tap a card.

It said the news API only gives a short summary. It added tags, a story details card and more stories from the same source. The page was longer, but the article part was still tiny. I sent a screenshot and said "I don't see a big difference from the card".

Then it offered an in-app browser and I agreed. Once I saw it working, I realised it only loaded the publisher's website inside the app, which was not what I had asked for. I explained again that I wanted the article content shown in the app's own page, not a copy of the publisher's page, because reading the article is the main purpose of opening a story. This was my third time describing the same need, so I was more specific about the result I expected.

At first the AI did not want to copy article text, because of copyright and because it can break. I said this was the main point of opening a card. So it tested the idea on 40 real stories first, and it worked for 29 of them. After that it built it. The app now reads the story's page and shows only the article text in my own page, and it hides the short summary once the text has loaded. Some sites block apps, and for those the AI decided not to work around the block. The page shows a message and a button for the original page, which opens in the in-app browser.

The screenshot I sent for this problem also showed two other things I had not mentioned: the bottom of the page was hidden behind the phone's navigation buttons, and the photo had stripes. The AI noticed both and fixed them.

### 2. The Profile tab, the crew rank and the font
The Profile tab only had my name and my username, so I told the AI it looked boring and asked it to do something. It redesigned it with a glowing avatar, some stats about my favourites, my recently saved stories, and a "crew rank" (Cadet, Pilot and so on) that you earn by saving stories. I did not like the crew rank. I told it to remove it, and it deleted the card and all the code and tests behind it.

I also did not like the font. To me it looked like the default AI font. I asked for something beautiful that still matches the app. The AI made a picture comparing four fonts on the app's real colours, and I chose Chakra Petch.
