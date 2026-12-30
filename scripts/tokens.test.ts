import assert from 'node:assert/strict';
import { test } from 'node:test';
import { converter } from 'culori';
import { colors, contrastPairs, palette } from '../tokens/tokens.source.ts';
import { buildCss, buildTs } from './build-tokens.ts';
import { contrast, toHex, toOklch } from './color.ts';

test('palette colors match the published Flexoki hex values', () => {
  assert.equal(toHex('bg', 'light'), '#fffcf0');
  assert.equal(toHex('bg', 'dark'), '#100f0f');
  assert.equal(toHex('accent', 'light'), '#205ea6');
});

test('every palette color fits in sRGB, so the fallback looks the same', () => {
  const toRgb = converter('rgb');
  // OKLCH rounded to four decimals can overshoot sRGB by a hair, so allow half of
  // one 8-bit step.
  const slack = 0.5 / 255;
  for (const [name, value] of Object.entries(palette)) {
    const { r, g, b } = toRgb(value)!;
    for (const channel of [r, g, b]) {
      assert.ok(channel >= -slack && channel <= 1 + slack, `${name} is outside sRGB`);
    }
  }
});

test('see-through colors keep their opacity in both formats', () => {
  assert.match(toOklch('sheen', 'light'), / \/ 0\.55\)$/);
  assert.equal(toHex('sheen', 'light'), '#fffcf08c');
});

test('contrast refuses see-through colors', () => {
  assert.throws(() => contrast('sheen', 'bg', 'light'), /see-through/);
});

test('every color has a contrast pair, unless it is only decoration', () => {
  const decoration = ['border', 'sheen', 'shadow'];
  const covered = new Set<string>(contrastPairs.flatMap(({ fg, bg }) => [fg, bg]));
  for (const name of Object.keys(colors)) {
    assert.ok(covered.has(name) || decoration.includes(name), `${name} has no pair`);
  }
});

test('CSS has the fallback before oklch, in both themes', () => {
  const css = buildCss();
  const [fallback = '', modern = ''] = css.split('@supports (color: oklch(0 0 0))');
  assert.match(fallback, /--color-bg: #fffcf0;/);
  assert.match(fallback, /--color-bg: #100f0f;/);
  assert.doesNotMatch(fallback, /: oklch\(/);
  assert.match(modern, /\[data-theme='dark'\]/);
  assert.equal(modern.match(/--color-bg: oklch\(/g)?.length, 2);
});

test('CSS uses milliseconds and TypeScript uses seconds', () => {
  assert.match(buildCss(), /--duration-base: 250ms;/);
  assert.match(buildTs(), /"base": 0\.25/);
});
