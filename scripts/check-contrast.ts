/** Fails if any pair in tokens.source.ts is below its minimum in either theme. */
import { contrastPairs } from '../tokens/tokens.source.ts';
import { contrast, type Theme } from './color.ts';

const themes: Theme[] = ['light', 'dark'];

for (const { fg, bg, min } of contrastPairs) {
  for (const theme of themes) {
    const ratio = contrast(fg, bg, theme);
    if (ratio >= min) continue;
    // Cut, not rounded: 4.497 must not print as a passing 4.50.
    const shown = Math.floor(ratio * 100) / 100;
    console.error(`${theme}: ${fg} on ${bg} is ${shown}:1, needs ${min}:1`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) {
  console.log(`${contrastPairs.length} contrast pairs pass in both themes`);
}
