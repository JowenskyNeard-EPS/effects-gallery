# Working rules

## How to work

- Read the real files before changing or describing them.
- Report problems before saying something is done. Be direct and brief.
- Say what was not verified. Never imply a check ran when it did not.
- Stop and ask Sky before anything that costs money or needs a login.
- Never type passwords or tokens. Never put secrets in files.

## Git and pull requests

- Every commit is authored as Jowensky Neard
  `<39292214+JowenskyNeard-EPS@users.noreply.github.com>`, never as Claude, and
  carries no Claude co-author line. If the git identity is unset, ask.
- A separate QA agent with fresh context checks the branch before each PR. It gets
  only the branch name and the spec, and it reports but never fixes.
- Every PR has a real description: what changed, why, and how it was tested. Post
  the same text in chat as clean text.
- Sky merges PRs.

## Subagents

- At most 3 at once, and only after the design tokens are done.
- They never push, open PRs, change git config, or install packages outside the spec.

## Code

- Simple code, small files, clear names. No abstraction until it is used twice.
- No dead code and no unused dependencies. Pin exact versions.
- Comments explain why, not what.

## Effects

- One animation library per effect. Motion for UI effects, GSAP only for scroll
  timelines.
- Colors in effect CSS come from tokens, never raw values.
- Respect `prefers-reduced-motion` with a still frame. Never block the keyboard or
  shift layout.
- Impact shake, Burst and Glitch flash at most 3 times per second.
- Photos and video are allowed. Use only files Sky provides or files whose license
  allows a public repo and site. List each file's source and license in
  `src/media/CREDITS.md`, strip location data, and keep files small.
- No WebGL or 3D. Ask Sky before building an effect that needs them.
