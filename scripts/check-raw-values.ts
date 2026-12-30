/** Fails if CSS or effect code uses a color that is not a token. */
import { globSync, readFileSync } from 'node:fs';
import { findRawValuesInCode, findRawValuesInCss } from './raw-values.ts';

const cssFiles = globSync(['src/**/*.css', '.storybook/**/*.css']).filter(
  (file) => !file.includes('generated'),
);
const codeFiles = globSync('src/effects/**/*.tsx');

function report(file: string, found: string[]) {
  if (found.length === 0) return;
  console.error(`${file}: use a token instead of ${found.join(', ')}`);
  process.exitCode = 1;
}

for (const file of cssFiles) report(file, findRawValuesInCss(readFileSync(file, 'utf8')));
for (const file of codeFiles) report(file, findRawValuesInCode(readFileSync(file, 'utf8')));

if (!process.exitCode) {
  console.log(`No raw colors in ${cssFiles.length + codeFiles.length} files`);
}
