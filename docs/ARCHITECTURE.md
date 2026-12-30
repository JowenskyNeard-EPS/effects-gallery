# Architecture

## Folders

| Path | What it holds |
| --- | --- |
| `tokens/tokens.source.ts` | The single source of design tokens |
| `src/tokens/generated/` | CSS and TypeScript built from it. Committed, never edited by hand |
| `src/effects/<name>/` | One effect: component, styles, stories |
| `src/lib/` | Code that effects share: the reduced motion hook, generated art, a button, the dot canvas loop |
| `src/media/` | Photos and video, the shared photo list, and `CREDITS.md` |
| `src/docs/` | The Storybook pages |
| `.storybook/` | Storybook setup, the story frame and the docs page layout |
| `scripts/` | The token generator, the checks and their tests |

## Tokens

`npm run tokens` reads the source and writes two files:

- `tokens.css` has CSS variables. Each color is written as sRGB hex first, then as OKLCH
  inside `@supports`, so older browsers still get a color.
- `tokens.ts` has durations in seconds and easings for Motion and GSAP, plus sRGB colors
  for Storybook's own theme, which cannot read CSS variables.

The generated files are committed so a pull request shows the real change. CI rebuilds
them and fails if they differ.

Colors are named for their job (`accent`, `shape-1`), not their hue. The dark theme can
then use a different hue without the name becoming wrong.

## Themes

The toolbar sets `data-theme` on the root element. Stories get it from `EffectStage`.
Pages without stories get it from `ThemedDocsContainer`, because Storybook runs
decorators only on stories. The Storybook sidebar always uses the light theme.

## Reduced motion

`useReducedMotion()` is the only switch. It follows the system setting unless a story
overrides it, which is how each Reduced Motion story works on any computer.
`EffectStage` mounts the effect again when the setting changes, so an effect that is
playing stops at once.

## Replay

`EffectStage` gives the effect a new React key. React then mounts it again, so each
effect only has to play on mount and clean up on unmount. Replay waits 400 ms between
runs, so holding the key down cannot make an effect flash quickly.

## Checks

| Command | What it checks |
| --- | --- |
| `npm run typecheck` | Types |
| `npm run lint` | ESLint, including the React hooks rules |
| `npm test` | The token generator and the raw value finder |
| `npm run check:tokens` | Drift, contrast in both themes, raw colors |
| `npm run check:effects` | Each effect has its files, stories, docs and reduced motion |
| `npm run check:a11y` | axe-core on every story and page, in both themes |

CI runs all of them and builds Storybook. Node runs the TypeScript scripts and tests
directly, so they need no extra tools.

axe-core rules that are off are listed with a reason in `scripts/check-a11y.ts`.

## Screenshot tests

There are none yet. Animated effects make screenshots that differ from run to run, and
fonts render differently on each system. The plan is to start with the Reduced Motion
stories, which are still, and take the reference images inside CI so that the system is
always the same.

## Version limits

- TypeScript stays on 6.0 until `typescript-eslint` supports version 7.
