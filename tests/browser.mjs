// One browser and one server for each state of the site (preview and published).
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before } from 'node:test';
import { build } from '../build.mjs';
import { serve } from '../serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
export const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');

export const STORE = 'https://play.google.com/store/apps/details?id=exemplo.teste';
export const APP_STORE = 'https://apps.apple.com/br/app/exemplo/id1234567890';
export const states = {
  preview: {},
  published: {
    storeUrl: STORE,
    appStoreUrl: APP_STORE,
    instagramUrl: 'https://www.instagram.com/exemplo/',
    amazonUrl: 'https://www.amazon.com.br?&linkCode=ll2&tag=exemplo-20',
    telegramUrl: 'https://t.me/+exemplo',
    contactEmail: 'contato@example.com',
    supportUrl: 'mailto:suporte@example.com',
    privacyUrl: 'https://example.com/privacidade',
    termsUrl: 'https://example.com/termos',
    siteUrl: 'https://example.com/',
    shareImage: 'https://example.com/share.png',
    indexable: true,
  },
};

let folder;
let browser;
const servers = {};

before(async () => {
  folder = await mkdtemp(join(tmpdir(), 'site-letrum-'));
  for (const [name, config] of Object.entries(states)) {
    const file = join(folder, `${name}.json`);
    await writeFile(file, JSON.stringify(config));
    servers[name] = await serve(await build(file, join(folder, name)));
  }
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  for (const server of Object.values(servers)) server.close();
  await rm(folder, { recursive: true, force: true });
});

export async function open(state, { width = 1440, height = 900, block, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  const page = await context.newPage();
  page.problems = [];
  page.on('pageerror', (error) => page.problems.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).hostname !== '127.0.0.1') page.problems.push(request.url());
  });
  if (block) await page.route(block, (route) => route.abort());
  await page.goto(`http://127.0.0.1:${servers[state].address().port}/`);
  return page;
}

export const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// The page redraws in the frame after a scroll or a choice.
export const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

export const axe = async (page, scope = 'html') => {
  await page.evaluate(axeSource);
  return page.evaluate(async (target) => {
    const result = await window.axe.run(target, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    });
    return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
  }, scope);
};
