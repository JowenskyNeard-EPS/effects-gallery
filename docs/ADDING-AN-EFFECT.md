# How to add an effect

## 1. Make the folder

Create `src/effects/<name>/` with these three files. Copy `count-up` to start.

| File | What it holds |
| --- | --- |
| `Effect.tsx` | The React component |
| `Effect.css` | Its styles |
| `Effect.stories.tsx` | Its stories and docs |

## 2. Build the effect

- Use one animation library. Motion is the default. GSAP is only for scroll timelines.
- Read durations and easings from `src/tokens/generated/tokens.ts` where one fits. Steps
  that need their own timing can use their own numbers.
- Use CSS variables such as `var(--color-accent)` for every color. Hex values, color
  functions and color names fail the check.
- Need a new color or size? Add it to `tokens/tokens.source.ts` and run
  `npm run tokens`. A new color also needs a contrast pair there.
- Play on mount, because Replay mounts the effect again. An effect that people trigger
  plays one short demo first.
- Stop moving within 5 seconds unless the reader is using the effect.
- Use `SceneArt` from `src/lib` for generated art, or a photo or video from `src/media/`.
  Use `MainButton` for a main button.
- A new photo or video needs a line in `src/media/CREDITS.md` with its source and
  license. Strip location data, remove sound from video, and keep photos under 150 KB
  and video under 500 KB. No WebGL or 3D without Sky's approval.
- Stop animations, timers and listeners when the component unmounts.

## 3. Respect the reader

- Call `useReducedMotion()`. When it returns true, show a still frame that carries the
  same information. Do not use the CSS media query, because the Reduced Motion story
  cannot switch it on.
- Hold the final size from the first frame. Nothing around the effect may move.
- Everything a mouse can do, a keyboard can do.
- Give screen readers the real content at once, and hide animated copies from them.
- Keep flashes to 3 per second or fewer.

## 4. Write the stories

- Export `Default`, and `ReducedMotion` with `parameters: { reducedMotion: true }`.
- Set `title` to `<Group>/<Effect name>`, using one of the six sidebar groups.
- Fill in the `effect` parameter. It builds the docs page: a description, tags for
  where it applies, tags for what it needs, and a notes line.

The Replay button and the theme switch are added for you.

## 5. Check it

Run `npm run check`, then `npm run build-storybook`, then `npm run check:a11y`. Then
look at the effect in both themes, use it with only the keyboard, and press Replay.
