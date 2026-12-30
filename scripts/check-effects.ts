/** Fails if an effect folder is missing something every effect must have. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const ROOT = 'src/effects';
const FILES = ['Effect.tsx', 'Effect.css', 'Effect.stories.tsx'];
const STORY_PARTS = {
  'a Default story': 'export const Default',
  'a ReducedMotion story': 'export const ReducedMotion',
  'the reducedMotion parameter': 'reducedMotion: true',
  'effect docs (satisfies EffectInfo)': 'satisfies EffectInfo',
};

const effects = readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isDirectory());

for (const { name } of effects) {
  const missing = FILES.filter((file) => !existsSync(`${ROOT}/${name}/${file}`));
  if (missing.length === 0) {
    const stories = readFileSync(`${ROOT}/${name}/Effect.stories.tsx`, 'utf8');
    for (const [label, text] of Object.entries(STORY_PARTS)) {
      if (!stories.includes(text)) missing.push(label);
    }
    const effect = readFileSync(`${ROOT}/${name}/Effect.tsx`, 'utf8');
    if (!effect.includes('useReducedMotion')) missing.push('useReducedMotion');
    if (/from 'motion/.test(effect) && /from 'gsap/.test(effect)) {
      missing.push('a single animation library (it imports both Motion and GSAP)');
    }
  }
  if (missing.length > 0) {
    console.error(`${name} is missing: ${missing.join(', ')}`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) console.log(`${effects.length} effects have every required part`);
