# AI Usage

## Tools
Claude (Anthropic) was used as a tutor and coding assistant.

## What AI helped with
- Decoding the assignment brief and planning scope, folder structure and timeline
- Choosing the Space News idea and the dark/orange design direction
- Writing the first version of the project code (screens, slices, API layer, theme, tests)
- Drafting this README structure

## What I checked myself
_To complete before submitting: run the app, read each file, and write what you verified._

## Corrections made to AI output
Issues found by running the tools on AI-written code, then fixed:
1. `tsc` rejected a `backgroundColor` prop on `StatusBar` (not supported in React Native 0.88) → removed.
2. Jest crashed because Redux's `immer` and `react-redux` ship ESM → added them to `transformIgnorePatterns`.
3. ESLint flagged inline styles and a component created inside render → moved styles and tab icons out.

_Add at least one correction that **you** found while testing on your phone (a bug, a wrong assumption, a design change) and explain what you changed and why._
