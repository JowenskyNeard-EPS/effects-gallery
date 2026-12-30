/**
 * Runs axe-core on every story and page of the built Storybook, in both themes.
 * Run `npm run build-storybook` first.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type axe from 'axe-core';
import { chromium, type Browser } from 'playwright';
import { preview } from 'vite';

const BUILD_DIR = 'storybook-static';
/** Pages mostly wait for effects to settle, so many can share one browser. */
const WORKERS = 18;
/** Every effect stops within 5 seconds, so axe then sees its final frame. */
const SETTLE_MS = 5500;
/** Still versions only need time to render. */
const STILL_SETTLE_MS = 1000;

/** Rules that are off, each with the reason. Keep this list short. */
const EXCEPTIONS: Record<string, string> = {
  region: 'Storybook shows each entry alone in an iframe, without page landmarks.',
  'landmark-one-main': 'Same reason: the main landmark belongs to the page around it.',
  'page-has-heading-one': 'A story is one effect, not a page, so it has no page heading.',
};

interface Entry {
  id: string;
  type: 'story' | 'docs';
}

interface Check extends Entry {
  theme: 'light' | 'dark';
}

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

async function runCheck(browser: Browser, baseUrl: string, check: Check): Promise<string[]> {
  const { id, type, theme } = check;
  const page = await browser.newPage();
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));

  try {
    const viewMode = type === 'docs' ? 'docs' : 'story';
    const root = type === 'docs' ? '#storybook-docs' : '#storybook-root';
    await page.goto(`${baseUrl}iframe.html?id=${id}&viewMode=${viewMode}&globals=theme:${theme}`);
    await page.waitForSelector(`${root} > *`);
    // Without this, a broken theme switch would test the light theme twice.
    await page.waitForSelector(`html[data-theme="${theme}"]`, { state: 'attached' });
    await page.waitForTimeout(id.endsWith('--reduced-motion') ? STILL_SETTLE_MS : SETTLE_MS);
    await page.addScriptTag({ path: axePath });
    const results = await page.evaluate(
      (rules) =>
        (window as unknown as { axe: typeof axe }).axe.run(document, { rules }),
      Object.fromEntries(Object.keys(EXCEPTIONS).map((rule) => [rule, { enabled: false }])),
    );
    for (const { id: rule, help, nodes } of results.violations) {
      for (const node of nodes) problems.push(`${rule}: ${help} (${node.target.join(' ')})`);
    }
  } catch (error) {
    problems.push(String(error));
  } finally {
    await page.close();
  }
  return problems;
}

if (!existsSync(`${BUILD_DIR}/index.json`)) {
  console.error('No Storybook build found. Run "npm run build-storybook" first.');
  process.exit(1);
}

const index = JSON.parse(readFileSync(`${BUILD_DIR}/index.json`, 'utf8')) as {
  entries: Record<string, Entry>;
};
const checks: Check[] = Object.values(index.entries).flatMap((entry) => [
  { ...entry, theme: 'light' as const },
  { ...entry, theme: 'dark' as const },
]);

const server = await preview({
  configFile: false,
  logLevel: 'error',
  build: { outDir: BUILD_DIR },
  preview: { port: 6107 },
});
const baseUrl = server.resolvedUrls?.local[0];
if (!baseUrl) throw new Error('The preview server did not start');
const browser = await chromium.launch();

const queue = [...checks];
let failed = 0;

async function work(url: string) {
  for (let check = queue.shift(); check; check = queue.shift()) {
    const problems = await runCheck(browser, url, check);
    if (problems.length === 0) continue;
    failed += 1;
    console.error(`FAIL ${check.id} (${check.theme})`);
    for (const problem of problems) console.error(`  ${problem}`);
  }
}

await Promise.all(Array.from({ length: WORKERS }, () => work(baseUrl)));
await browser.close();
await server.close();

console.log(`${checks.length - failed} of ${checks.length} accessibility checks passed`);
for (const [rule, reason] of Object.entries(EXCEPTIONS)) {
  console.log(`Rule "${rule}" is off: ${reason}`);
}
if (failed > 0) process.exitCode = 1;
