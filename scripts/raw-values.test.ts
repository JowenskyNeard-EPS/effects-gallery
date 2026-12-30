import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRawValuesInCode, findRawValuesInCss } from './raw-values.ts';

test('finds each kind of raw color in CSS', () => {
  assert.deepEqual(findRawValuesInCss('.a { color: #fff; }'), ['#fff']);
  assert.deepEqual(findRawValuesInCss('.a { color: rgb(0 0 0); }'), ['rgb(']);
  assert.deepEqual(findRawValuesInCss('.a { border: 1px solid red; }'), ['red']);
  assert.deepEqual(findRawValuesInCss('.a { color: var(--blue-600); }'), ['blue-600']);
  assert.deepEqual(findRawValuesInCss('.a { color: tomato }'), ['tomato']);
  assert.deepEqual(findRawValuesInCss('.a { color: CanvasText; }'), ['CanvasText']);
  assert.deepEqual(findRawValuesInCss('.a { color: device-cmyk(0 0 0 0); }'), [
    'device-cmyk(',
  ]);
  assert.deepEqual(
    findRawValuesInCss('.a { background: url("data:image/svg+xml;utf8,<svg/>"); }'),
    ['url("data:'],
  );
});

test('accepts tokens, keywords, comments and selectors', () => {
  const css = `
    /* like #fff or red */
    .tan:hover, #fab { color: var(--color-text); }
    .b { background: transparent; border-color: currentColor; }
    .c { animation: tan-line var(--duration-base); }
  `;
  assert.deepEqual(findRawValuesInCss(css), []);
});

test('finds raw colors in code but ignores color words in text', () => {
  assert.deepEqual(findRawValuesInCode(`const a = '#ff0000';`), ['#ff0000']);
  assert.deepEqual(findRawValuesInCode(`<p>The red one</p>`), []);
});
