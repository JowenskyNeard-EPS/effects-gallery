# Effects Gallery

A Storybook site that collects motion and visual effects for the web. Each effect has a
live demo, a reduced-motion version, and short notes on where it applies and what it
needs.

Live site: [sky-effects-gallery.vercel.app](https://sky-effects-gallery.vercel.app)

## Start

You need Node 24.2 or newer.

```bash
npm ci
npm run storybook
```

Storybook opens at http://localhost:6006.

## Check your work

```bash
npm run check
npm run build-storybook
npx playwright install --only-shell chromium
npm run check:a11y
```

`npm run check` runs the types, lint, tests, token checks and effect checks. The
accessibility check needs the built site and Chromium. You install Chromium only once.

## Status

- **Built:** all 27 Phase 1 effects and 18 Phase 2 effects.
- **Later:** the 5 ideas in [the backlog](docs/EFFECTS-BACKLOG.md). Each needs WebGL or 3D.

## Read more

- [How it is built](docs/ARCHITECTURE.md)
- [How to add an effect](docs/ADDING-AN-EFFECT.md)
- [Working rules](CLAUDE.md)

## Credits

- Photos and video: Sky (Jowensky Neard). See [the media credits](src/media/CREDITS.md)
- Colors: [Flexoki](https://github.com/kepano/flexoki) by Steph Ango, MIT
- Font: [Departure Mono](https://departuremono.com) by Helena Zhang, SIL Open Font License
- Animation: [Motion](https://motion.dev), MIT
- Scroll timelines: [GSAP](https://gsap.com), free under its
  [standard license](https://gsap.com/standard-license)
