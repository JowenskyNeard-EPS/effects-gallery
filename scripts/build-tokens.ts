/**
 * Generates src/tokens/generated from tokens/tokens.source.ts.
 *
 *   node scripts/build-tokens.ts           writes the files
 *   node scripts/build-tokens.ts --check   fails if the committed files are stale
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import {
  colors,
  durations,
  easings,
  scales,
  type ColorName,
} from '../tokens/tokens.source.ts';
import { toHex, toOklch, type Theme } from './color.ts';

const OUT_DIR = new URL('../src/tokens/generated/', import.meta.url);
const HEADER = 'Generated from tokens/tokens.source.ts by `npm run tokens`. Do not edit.';

const colorNames = Object.keys(colors) as ColorName[];
const bezier = (points: readonly number[]) => `cubic-bezier(${points.join(', ')})`;

function colorBlock(
  selector: string,
  theme: Theme,
  convert: (name: ColorName, theme: Theme) => string,
  indent = '',
): string {
  const lines = colorNames.map(
    (name) => `${indent}  --color-${name}: ${convert(name, theme)};`,
  );
  return [
    `${indent}${selector} {`,
    `${indent}  color-scheme: ${theme};`,
    ...lines,
    `${indent}}`,
  ].join('\n');
}

export function buildCss(): string {
  const scaleLines = Object.entries(scales).flatMap(([group, values]) =>
    Object.entries(values).map(([key, value]) => `  --${group}-${key}: ${value};`),
  );
  const motionLines = [
    ...Object.entries(durations).map(([key, ms]) => `  --duration-${key}: ${ms}ms;`),
    ...Object.entries(easings).map(([key, points]) => `  --ease-${key}: ${bezier(points)};`),
  ];
  const light = ":root,\n[data-theme='light']";
  const dark = "[data-theme='dark']";

  return `/* ${HEADER} */

:root {
${[...scaleLines, ...motionLines].join('\n')}
}

/* sRGB fallback for browsers without oklch(). */
${colorBlock(light, 'light', toHex)}

${colorBlock(dark, 'dark', toHex)}

@supports (color: oklch(0 0 0)) {
${colorBlock(light.replace('\n', '\n  '), 'light', toOklch, '  ')}

${colorBlock(dark, 'dark', toOklch, '  ')}
}
`;
}

export function buildTs(): string {
  const hexFor = (theme: Theme) =>
    Object.fromEntries(colorNames.map((name) => [name, toHex(name, theme)]));
  const seconds = Object.fromEntries(
    Object.entries(durations).map(([key, ms]) => [key, ms / 1000]),
  );
  const print = (value: unknown) => JSON.stringify(value, null, 2);

  return `// ${HEADER}

/** Seconds, for Motion and GSAP. */
export const duration = ${print(seconds)} as const;

/** Cubic bezier control points, for Motion. */
export const easing = ${print(easings)} as const;

/** CSS values shared by both themes. Each one is also a CSS variable. */
export const scales = ${print(scales)} as const;

/** sRGB copies of the theme colors, for code that cannot read CSS variables. */
export const themeColors = {
  light: ${print(hexFor('light'))},
  dark: ${print(hexFor('dark'))},
} as const;
`;
}

function main() {
  const files = { 'tokens.css': buildCss(), 'tokens.ts': buildTs() };
  const check = process.argv.includes('--check');
  mkdirSync(OUT_DIR, { recursive: true });

  for (const [name, content] of Object.entries(files)) {
    const url = new URL(name, OUT_DIR);
    if (!check) {
      writeFileSync(url, content);
      console.log(`Wrote src/tokens/generated/${name}`);
    } else if (readFileSync(url, 'utf8') !== content) {
      console.error(`src/tokens/generated/${name} is stale. Run "npm run tokens".`);
      process.exitCode = 1;
    } else {
      console.log(`src/tokens/generated/${name} is up to date`);
    }
  }
}

if (import.meta.main) main();
