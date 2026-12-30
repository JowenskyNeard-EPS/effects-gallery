# Effects Gallery

A Storybook site that collects motion and visual effects for the web. Each effect
has a live demo, a reduced-motion version, and short notes on where it applies and
what it needs.

## Status

Just started. This commit holds only this file and [CLAUDE.md](CLAUDE.md), the
working rules for the repo. Setup steps will be added with the tooling.

## Plan

1. **Foundation:** design tokens, tooling, CI, docs, and 3 starter effects
   (Count up, Typewriter, Light sweep).
2. **Phase 1:** the other 24 effects, for 27 in total.
3. **Phase 2:** a backlog of further ideas, listed but not built.

## Stack

Storybook, React, Vite and TypeScript, with plain CSS and design tokens. Motion
drives UI effects. GSAP is used only for scroll timelines.
