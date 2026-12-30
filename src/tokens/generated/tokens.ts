// Generated from tokens/tokens.source.ts by `npm run tokens`. Do not edit.

/** Seconds, for Motion and GSAP. */
export const duration = {
  "fast": 0.15,
  "base": 0.25,
  "slow": 0.5,
  "slower": 0.9,
  "long": 1.6
} as const;

/** Cubic bezier control points, for Motion. */
export const easing = {
  "out": [
    0.16,
    1,
    0.3,
    1
  ],
  "in": [
    0.7,
    0,
    0.84,
    0
  ],
  "in-out": [
    0.65,
    0,
    0.35,
    1
  ],
  "overshoot": [
    0.34,
    1.56,
    0.64,
    1
  ]
} as const;

/** CSS values shared by both themes. Each one is also a CSS variable. */
export const scales = {
  "space": {
    "1": "0.25rem",
    "2": "0.5rem",
    "3": "0.75rem",
    "4": "1rem",
    "5": "1.5rem",
    "6": "2rem",
    "7": "3rem",
    "8": "4rem"
  },
  "font": {
    "display": "'Departure Mono', ui-monospace, monospace",
    "body": "system-ui, -apple-system, sans-serif"
  },
  "text": {
    "sm": "0.875rem",
    "md": "1rem",
    "lg": "1.25rem",
    "xl": "1.75rem",
    "2xl": "2.5rem",
    "3xl": "4rem"
  },
  "leading": {
    "tight": "1.15",
    "body": "1.55"
  },
  "radius": {
    "sm": "0.25rem",
    "md": "0.5rem",
    "lg": "1rem",
    "full": "999px"
  },
  "shadow": {
    "sm": "0 1px 2px var(--color-shadow)",
    "md": "0 6px 20px var(--color-shadow)"
  },
  "z": {
    "base": "0",
    "raised": "1",
    "overlay": "10"
  }
} as const;

/** sRGB copies of the theme colors, for code that cannot read CSS variables. */
export const themeColors = {
  light: {
  "bg": "#fffcf0",
  "surface": "#f2f0e5",
  "surface-strong": "#e6e4d9",
  "text": "#100f0f",
  "text-muted": "#575653",
  "border": "#cecdc3",
  "border-strong": "#878580",
  "accent": "#205ea6",
  "on-accent": "#fffcf0",
  "focus": "#205ea6",
  "shape-1": "#24837b",
  "shape-2": "#a02f6f",
  "shape-3": "#ad8301",
  "shape-4": "#5e409d",
  "shape-5": "#66800b",
  "shape-6": "#bc5215",
  "sheen": "#fffcf08c",
  "shadow": "#100f0f33"
},
  dark: {
  "bg": "#100f0f",
  "surface": "#1c1b1a",
  "surface-strong": "#282726",
  "text": "#cecdc3",
  "text-muted": "#9f9d96",
  "border": "#403e3c",
  "border-strong": "#878580",
  "accent": "#66a0c8",
  "on-accent": "#100f0f",
  "focus": "#66a0c8",
  "shape-1": "#3aa99f",
  "shape-2": "#ce5d97",
  "shape-3": "#d0a215",
  "shape-4": "#8b7ec8",
  "shape-5": "#879a39",
  "shape-6": "#da702c",
  "sheen": "#fffcf08c",
  "shadow": "#100f0f33"
},
} as const;
