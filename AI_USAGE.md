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
_To be written by the author._

## Where I corrected or changed its output, and why
_To be written by the author._
