import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { build, render } from '../build.mjs';
import { serve } from '../serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');

const STORE = 'https://play.google.com/store/apps/details?id=exemplo.teste';
const WIDTHS = [320, 360, 390, 768, 1024, 1440];
const states = {
  preview: {},
  published: {
    storeUrl: STORE,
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

async function open(state, { width = 1440, height = 900, block, ...options } = {}) {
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

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const state of Object.keys(states)) {
  describe(state, () => {
    for (const width of WIDTHS) {
      test(`${width}px: sem rolagem lateral e sem violação no axe`, async () => {
        const page = await open(state, { width, reducedMotion: 'reduce' });
        assert.equal(await overflow(page), 0);
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
        await page.evaluate(axeSource);
        const violations = await page.evaluate(async () => {
          const result = await window.axe.run(document, {
            runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
          });
          return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
        });
        assert.deepEqual(violations, []);
        assert.deepEqual(page.problems, []);
        await page.context().close();
      });
    }

    test('âncoras existem, links têm destino e há um H1', async () => {
      const page = await open(state);
      const broken = await page.$$eval('a', (links) =>
        links
          .map((link) => link.getAttribute('href'))
          .filter((href) => !href || href === '#' || (href[0] === '#' && !document.querySelector(href))),
      );
      assert.deepEqual(broken, []);
      assert.equal(await page.locator('h1').count(), 1);
      await page.context().close();
    });

    test('controles visíveis têm ao menos 44 px de altura', async () => {
      const page = await open(state, { width: 360 });
      const small = await page.$$eval('a, button, summary, .pill, .pick, .star, input[type=range]', (items) =>
        items
          .map((item) => [item.textContent.trim(), item.getBoundingClientRect().height])
          .filter(([, height]) => height > 0 && height < 44),
      );
      assert.deepEqual(small, []);
      await page.context().close();
    });
  });
}

test('prévia: noindex, sem loja e sem links ausentes', async () => {
  const page = await open('preview');
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
  assert.equal(await page.getByText('Google Play').count(), 0);
  assert.equal(await page.getByText('Privacidade').count(), 0);
  assert.equal(await page.locator('.hero .actions a').textContent(), 'Ver como funciona');
  await page.context().close();
});

test('publicado: indexável, com loja, rodapé e metadados', async () => {
  const page = await open('published');
  assert.equal(await page.locator('meta[name=robots]').count(), 0);
  assert.equal(await page.locator(`main a[href="${STORE}"]`).count(), 2);
  assert.equal(await page.getByRole('link', { name: 'Enviar e-mail ao suporte' }).count(), 1);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://example.com/');
  await page.context().close();
});

test('publicado: a loja no cabeçalho só aparece depois da abertura, sem saltos', async () => {
  const page = await open('published');
  const store = page.locator('.header-store');
  const menuLeft = () => page.locator('.menu').evaluate((menu) => menu.getBoundingClientRect().left);
  assert.equal(await store.isVisible(), false);
  const left = await menuLeft();
  await page.locator('#biblioteca').scrollIntoViewIfNeeded();
  await store.waitFor({ state: 'visible' });
  assert.equal(await menuLeft(), left);
  await page.context().close();

  const phone = await open('published', { width: 390 });
  await phone.locator('#biblioteca').scrollIntoViewIfNeeded();
  assert.equal(await phone.locator('.header-store').isVisible(), false);
  await phone.context().close();
});

test('menu: abre, fecha ao escolher e devolve o foco com Esc', async () => {
  const page = await open('preview', { width: 390 });
  const button = page.getByRole('button', { name: 'Menu' });
  const link = page.getByRole('navigation').getByRole('link', { name: 'Biblioteca' });
  assert.equal(await link.isVisible(), false);
  await button.focus();
  await page.keyboard.press('Enter');
  assert.equal(await button.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  assert.equal(await link.isVisible(), false);
  assert.equal(await button.evaluate((el) => el === document.activeElement), true);
  await button.click();
  await link.click();
  assert.equal(await button.getAttribute('aria-expanded'), 'false');
  assert.equal(new URL(page.url()).hash, '#biblioteca');
  await page.context().close();
});

test('abertura: a escolha do livro muda a página em que a leitura parou', async () => {
  const page = await open('preview', { width: 390 });
  const marks = () => page.locator('.mark:visible').allTextContents();
  assert.deepEqual(await marks(), ['FrankensteinVocê parou na página\u00a084 de 240']);
  await page.getByRole('radio', { name: 'Frankenstein' }).focus();
  await page.keyboard.press('ArrowRight');
  assert.deepEqual(await marks(), ['Alice no País das MaravilhasVocê parou na página\u00a064 de 144']);
  await page.reload();
  assert.equal(await page.getByRole('radio', { name: 'Frankenstein' }).isChecked(), true);
  await page.context().close();
});

test('hábito: os minutos por dia mudam a frase e a estante', async () => {
  const page = await open('preview');
  const title = page.locator('#titulo-habito');
  const spines = () => page.locator('.habit__shelf i:not(.is-off)').count();
  assert.equal(await title.textContent(), '15\u00a0minutos por dia podem virar 11\u00a0livros em um ano.');
  assert.equal(await spines(), 11);
  const slider = page.getByRole('slider');
  await slider.focus();
  await page.keyboard.press('End');
  assert.equal(await title.textContent(), '60\u00a0minutos por dia podem virar 46\u00a0livros em um ano.');
  assert.equal(await spines(), 46);
  assert.equal(await slider.getAttribute('aria-valuetext'), '60 minutos por dia, cerca de 46 livros em um ano');
  await page.context().close();
});

test('exemplos: cronômetro, ferramentas, sequência, spoiler, dupla e imagem respondem', async () => {
  const page = await open('preview', { width: 390 });
  const button = (name) => page.getByRole('button', { name });
  await button('Iniciar leitura').click();
  await page.waitForFunction(() => document.querySelector('[data-clock]').textContent === '00:01');
  await button('Pausar').click();
  assert.equal(await button('Retomar').count(), 1);

  const meaning = page.getByText('Triste e sombrio, a ponto de dar medo.');
  await button('Dicionário').click();
  assert.equal(await meaning.isVisible(), true);
  assert.equal(await page.locator('[data-clock]').isVisible(), false);
  await page.waitForTimeout(200);
  const colors = await button('Dicionário').evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]);
  assert.deepEqual(colors, ['rgb(255, 255, 255)', 'rgb(42, 27, 46)'], 'ferramenta aberta legível com o mouse em cima');
  await button('Tradutor').click();
  assert.equal(await page.getByText('Escute os filhos da noite. Que música eles fazem!').isVisible(), true);
  assert.equal(await meaning.isVisible(), false);
  await button('Som ambiente').click();
  assert.equal(await page.getByText('O som pausa junto com o cronômetro.').isVisible(), true);
  await button('Som ambiente').click();
  assert.equal(await page.locator('[data-clock]').isVisible(), true);

  await button('Registrar leitura de hoje').click();
  assert.equal(await page.locator('[data-streak]').textContent(), '15');
  await button('Desfazer').click();
  assert.equal(await page.locator('[data-streak]').textContent(), '14');

  const spoiler = page.getByText('O bebê virou um porco e ninguém estranhou!');
  assert.equal(await spoiler.isVisible(), false);
  await button('Ver conteúdo com spoiler').click();
  assert.equal(await spoiler.isVisible(), true);
  assert.equal(await spoiler.evaluate((el) => el === document.activeElement), true);

  const comment = page.getByText('Eu não esperava esse pedido!');
  assert.equal(await comment.isVisible(), false);
  await button('Terminei o capítulo 34').click();
  assert.equal(await comment.isVisible(), true);

  await page.getByRole('radio', { name: '3 de 5 estrelas' }).check();
  assert.equal(await page.getByRole('img', { name: '3 de 5 estrelas' }).count(), 1);
  assert.equal(await page.locator('.stars .is-off').count(), 2);
  const background = () => page.locator('.story__art').evaluate((el) => getComputedStyle(el).backgroundColor);
  const night = await background();
  await page.getByRole('radio', { name: 'Creme' }).check();
  await page.waitForTimeout(400);
  assert.notEqual(await background(), night);
  await page.getByRole('radio', { name: 'Sessão de leitura' }).check();
  assert.equal(await page.getByText('Onde parei').isVisible(), true);
  assert.equal(await page.getByText('Li de luz acesa e dormi com a janela fechada.').isVisible(), false);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('teclado: o primeiro Tab leva ao atalho de conteúdo', async () => {
  const page = await open('preview');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Pular para o conteúdo');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo');
  await page.context().close();
});

test('sem JavaScript: menu, exemplos completos e respostas disponíveis', async () => {
  for (const width of [320, 1440]) {
    const page = await open('preview', { width, javaScriptEnabled: false });
    assert.equal(await page.locator('.menu a:visible').count(), 6);
    assert.equal(await page.locator('.habit__shelf i').count(), 11);
    for (const text of ['O bebê virou um porco e ninguém estranhou!', 'Eu não esperava esse pedido!']) {
      assert.equal(await page.getByText(text).isVisible(), true);
    }
    assert.equal(await page.locator('.pills.js-only').first().isVisible(), false);
    assert.equal(await page.locator('.menu-button').isVisible(), false);
    await page.locator('summary').first().click();
    assert.equal(await page.locator('details p').first().isVisible(), true);
    await page.getByRole('radio', { name: 'Drácula' }).check();
    assert.equal(await page.locator('.mark--dracula').isVisible(), true);
    await page.context().close();
  }
});

test('zoom de 200%, texto dobrado e imagens ausentes não quebram a página', async () => {
  // 200% of zoom on a 1280 px window leaves 640 CSS pixels.
  const zoomed = await open('preview', { width: 640, height: 450 });
  assert.equal(await overflow(zoomed), 0);
  await zoomed.context().close();

  const largeText = await open('preview', { width: 390 });
  await largeText.addStyleTag({ content: 'html { font-size: 200% }' });
  assert.equal(await overflow(largeText), 0);
  await largeText.context().close();

  const noImages = await open('preview', { width: 390, block: /\.(svg|webp|png)$/ });
  assert.equal(await overflow(noImages), 0);
  assert.equal(await noImages.locator('.reading__title').isVisible(), true);
  await noImages.context().close();
});

test('voltar ao início leva ao topo', async () => {
  for (const width of [390, 1440]) {
    const page = await open('preview', { width });
    await page.getByRole('link', { name: 'Voltar ao início' }).click();
    await page.waitForFunction(() => window.scrollY === 0);
    await page.context().close();
  }
});

test('movimento reduzido desliga as transições', async () => {
  const page = await open('preview', { reducedMotion: 'reduce' });
  assert.equal(await page.locator('.hero').evaluate((el) => getComputedStyle(el).transitionDuration), '0s');
  await page.context().close();
});

test('configuração: recusa loja inválida e indexação incompleta', () => {
  assert.throws(() => render('', { storeUrl: 'https://play.google.com/apps/testing/exemplo' }));
  assert.throws(() => render('', { storeUrl: STORE, indexable: true }));
  assert.throws(() => render('', { privacyUrl: '#' }));
});
