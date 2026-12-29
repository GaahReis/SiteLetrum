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
const APP_STORE = 'https://apps.apple.com/br/app/exemplo/id1234567890';
const WIDTHS = [320, 360, 390, 768, 1024, 1440];
const states = {
  preview: {},
  published: {
    storeUrl: STORE,
    appStoreUrl: APP_STORE,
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
      const small = await page.$$eval('a, button, summary, .pill', (items) =>
        items
          .map((item) => [item.textContent.trim(), item.getBoundingClientRect().height])
          .filter(([, height]) => height > 0 && height < 44),
      );
      assert.deepEqual(small, []);
      await page.context().close();
    });
  });
}

test('prévia: noindex, lojas em breve e sem links ausentes', async () => {
  const page = await open('preview');
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
  for (const name of ['Em breve na Google Play', 'Em breve na App Store']) {
    const buttons = page.getByRole('button', { name });
    assert.equal(await buttons.count(), 5);
    assert.equal(await buttons.first().isDisabled(), true);
  }
  assert.equal(await page.locator('a.store').count(), 0);
  assert.equal(await page.getByText(/exemplo/i).count(), 0);
  assert.equal(await page.getByText('Privacidade').count(), 0);
  assert.equal(await page.locator('.hero .actions a').textContent(), 'Ver como funciona');
  await page.context().close();
});

test('publicado: indexável, com loja, rodapé e metadados', async () => {
  const page = await open('published');
  assert.equal(await page.locator('meta[name=robots]').count(), 0);
  assert.equal(await page.locator(`main a[href="${STORE}"]`).count(), 6);
  assert.equal(await page.locator(`main a[href="${APP_STORE}"]`).count(), 6);
  assert.equal(await page.getByRole('link', { name: 'Enviar e-mail ao suporte' }).count(), 1);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://example.com/');
  await page.context().close();
});

test('a loja no cabeçalho só aparece depois da abertura, sem saltos', async () => {
  const page = await open('preview');
  const store = page.locator('.header-store');
  const menuLeft = () => page.locator('.menu').evaluate((menu) => menu.getBoundingClientRect().left);
  assert.equal(await store.isVisible(), false);
  const left = await menuLeft();
  await page.locator('#biblioteca').scrollIntoViewIfNeeded();
  await store.waitFor({ state: 'visible' });
  assert.equal(await menuLeft(), left);
  await page.context().close();

  const phone = await open('preview', { width: 390 });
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

test('modos: teclado troca o exemplo, mantém o foco e recarregar volta a Tempo', async () => {
  const page = await open('preview');
  const visible = () => page.locator('.mode__text:visible').allTextContents();
  assert.match((await visible()).join(), /^Escolha quantos minutos/);
  await page.getByRole('radio', { name: 'Tempo' }).focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(250);
  assert.deepEqual(await visible(), ['Leia por 25\u00a0minutos e descanse por\u00a05. É só ligar o Pomodoro no modo Tempo.']);
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(250);
  assert.deepEqual(await visible(), ['Escolha quantas páginas quer ler e veja em qual vai parar.']);
  assert.equal(await page.evaluate(() => document.activeElement.value), 'pages');
  await page.getByRole('radio', { name: 'Despertador' }).check();
  await page.waitForTimeout(250);
  assert.deepEqual(await visible(), ['Escolha a hora de parar e leia sem olhar o relógio.']);
  await page.reload();
  assert.equal(await page.getByRole('radio', { name: 'Tempo' }).isChecked(), true);
  await page.context().close();
});

test('exemplos: cronômetro, sequência, fundo, dupla e estante respondem', async () => {
  const page = await open('preview', { width: 390 });
  const button = (name) => page.getByRole('button', { name });
  await button('Iniciar leitura').click();
  await page.waitForFunction(() => document.querySelector('[data-clock]').textContent === '00:01');
  await button('Pausar').click();
  assert.equal(await button('Retomar').count(), 1);

  await button('Dicionário').click();
  const [ground, ink] = await button('Dicionário').evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]);
  assert.deepEqual([ground, ink], ['rgb(77, 43, 163)', 'rgb(255, 255, 255)'], 'ícone aberto legível com o mouse em cima');
  assert.equal(await page.getByText('Triste e sombrio, a ponto de dar medo.').isVisible(), true);
  assert.equal(await page.locator('[data-clock]').isVisible(), false);
  await button('Tradutor').click();
  assert.equal(await page.getByText('Cuidado: não tenho medo de nada, e por isso sou poderoso.').isVisible(), true);
  assert.equal(await page.getByText('Triste e sombrio, a ponto de dar medo.').isVisible(), false);
  await button('Som ambiente').click();
  assert.equal(await page.getByText('O som pausa junto com o cronômetro.').isVisible(), true);
  await button('Som ambiente').click();
  assert.equal(await page.locator('[data-clock]').isVisible(), true);

  await button('Registrar leitura de hoje').click();
  assert.equal(await page.locator('[data-streak]').textContent(), '15');
  await button('Desfazer').click();
  assert.equal(await page.locator('[data-streak]').textContent(), '14');

  const background = () => page.locator('.story__art').evaluate((el) => getComputedStyle(el).backgroundColor);
  const cream = await background();
  await page.getByRole('radio', { name: 'Noite' }).check();
  await page.waitForTimeout(300);
  assert.notEqual(await background(), cream);

  await page.getByRole('radio', { name: '15 minutos' }).check();
  await page.getByRole('radio', { name: '24 livros' }).check();
  assert.equal(await page.locator('[data-goal-day]').textContent(), '12 de 15 min hoje');
  assert.equal(await page.locator('.minutes li').count(), 15);
  assert.equal(await page.locator('.minutes .is-read').count(), 12);
  assert.equal(await page.locator('[data-goal-year]').textContent(), '4 de 24 livros no ano');
  assert.equal(await page.locator('.case li').count(), 24);
  await page.getByRole('radio', { name: '6 livros' }).check();
  assert.equal(await page.locator('.case li').count(), 6);

  const review = page.locator('#avaliacao');
  const rating = review.locator('[data-rating-value]');
  assert.equal(await rating.textContent(), '4,5 de 5 estrelas');
  for (const [star, value] of [[5, '5'], [5, '4,5'], [3, '3'], [3, '2,5'], [3, '3'], [1, '1'], [1, '1']]) {
    await review.locator(`input[value="${star}"]`).click();
    assert.equal(await rating.textContent(), `${value} de 5 estrelas`);
    assert.equal(await review.getByRole('radio', { name: `${value} de 5 estrelas`, exact: true }).isChecked(), true);
  }
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  assert.equal(await rating.textContent(), '1,5 de 5 estrelas');
  await review.getByRole('checkbox', { name: 'Surtei' }).check();
  await review.getByRole('checkbox', { name: 'Chorei' }).uncheck();
  assert.equal(await review.getByRole('checkbox', { checked: true }).count(), 2);

  assert.equal(await page.getByText('Onde parei').isVisible(), true);
  await page.getByRole('radio', { name: 'Resenha' }).check();
  assert.equal(await page.getByText('Onde parei').isVisible(), false);
  assert.equal(await page.getByRole('img', { name: '5 de 5 estrelas' }).count(), 1);
  assert.equal(await page.getByText('Li de luz acesa e dormi com a janela fechada.').isVisible(), true);

  const spoiler = page.getByText('O bebê virou um porco e ninguém estranhou!');
  assert.equal(await spoiler.isVisible(), false);
  await button('Ver conteúdo com spoiler').click();
  assert.equal(await spoiler.isVisible(), true);
  assert.equal(await spoiler.evaluate((el) => el === document.activeElement), true);

  const comment = page.getByText('Ele criou a criatura e fugiu!');
  assert.equal(await comment.isVisible(), false);
  await button('Terminei o capítulo 5').click();
  assert.equal(await comment.isVisible(), true);

  const library = page.locator('#biblioteca');
  const titles = () => library.locator('.shelf__title:visible').allTextContents();
  const count = library.locator('[data-manage-count]');
  assert.equal((await titles()).length, 4);
  await button('Drácula').first().click();
  assert.equal(await count.textContent(), 'Lido 2 vezes');
  await button('Registrar leitura anterior').click();
  assert.equal(await count.textContent(), 'Lido 3 vezes');
  await button('Iniciar releitura').click();
  assert.deepEqual(await titles(), ['Um estudo em vermelho', 'Drácula']);
  assert.equal(await count.textContent(), 'Quarta leitura deste livro');
  assert.equal(await library.getByText('Relendo agora').isVisible(), true);
  await library.getByRole('radio', { name: 'Lidos' }).check();
  assert.equal((await titles()).length, 4);
  await button('Drácula').first().click();
  await library.getByRole('radio', { name: 'Concluído' }).check();
  assert.equal(await count.textContent(), 'Lido 4 vezes');
  await library.getByRole('radio', { name: 'Abandonados' }).check();
  assert.equal(await library.getByText('Nenhum livro em “Abandonados”').isVisible(), true);
  await library.getByRole('radio', { name: 'Pausados' }).check();
  await library.getByRole('radio', { name: 'Quero ler' }).last().check();
  assert.deepEqual(await titles(), ['Dom Quixote', 'Moby Dick']);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('estante: a lombada abre o livro, a frase vira anotação e o livro recebe nota', async () => {
  for (const width of [390, 1440]) {
    const page = await open('preview', { width });
    const heights = await page.locator('.spine img').evaluateAll((all) => all.map((img) => img.getBoundingClientRect().height));
    assert.deepEqual(heights, [...heights].sort((a, b) => b - a));
    await page.getByRole('button', { name: 'Drácula, de Bram Stoker' }).click();
    const bottoms = await page.locator('.spine img').evaluateAll((all) => all.map((img) => Math.round(img.getBoundingClientRect().bottom)));
    assert.equal(new Set(bottoms).size, 1);
    const reader = page.locator('.reader');
    await reader.getByText('Escute só: os filhos da noite.').click();
    assert.match(await reader.locator('[data-step=note] [data-quote]').textContent(), /filhos da noite/);
    await reader.getByLabel('Seu comentário').fill('Que medo!');
    await reader.getByRole('radio', { name: 'Azul' }).check();
    await reader.getByRole('button', { name: 'Salvar anotação' }).click();
    assert.equal(await reader.locator('[data-step=saved] [data-saved-comment]').textContent(), 'Que medo!');
    await page.addScriptTag({ content: axeSource });
    const { violations } = await page.evaluate(() => window.axe.run('.closing'));
    assert.deepEqual(violations.map(({ id }) => id), []);
    await reader.getByRole('button', { name: 'Avaliar até aqui' }).click();
    await reader.getByRole('button', { name: 'Salvar avaliação' }).click();
    assert.match(await reader.getByRole('alert').textContent(), /Escolha de 1 a 5/);
    await reader.getByRole('radio', { name: '4 de 5 estrelas' }).check();
    await reader.getByRole('radio', { name: '4 de 5 estrelas' }).click();
    await reader.getByRole('button', { name: 'Salvar avaliação' }).click();
    assert.match(await reader.locator('[data-rated]').textContent(), /: 3,5 de 5/);
    assert.equal(await overflow(page), 0);
    await reader.getByRole('button', { name: 'Escolher outro livro' }).click();
    assert.equal(await reader.isVisible(), false);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});

test('teclado: o primeiro Tab leva ao atalho de conteúdo', async () => {
  const page = await open('preview');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Pular para o conteúdo');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo');
  await page.context().close();
});

test('sem JavaScript: menu, cinco exemplos e respostas disponíveis', async () => {
  for (const width of [320, 1440]) {
    const page = await open('preview', { width, javaScriptEnabled: false });
    assert.equal(await page.locator('.menu a:visible').count(), width < 1024 ? 7 : 6);
    assert.equal(await page.locator('.mode__text:visible').count(), 5);
    assert.equal(await page.getByText('O bebê virou um porco e ninguém estranhou!').isVisible(), true);
    assert.equal(await page.locator('.pills.js-only').first().isVisible(), false);
    assert.equal(await page.locator('.menu-button').isVisible(), false);
    await page.locator('summary').first().click();
    assert.equal(await page.locator('details p').first().isVisible(), true);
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
  assert.equal(await noImages.locator('.hero .reading__title').isVisible(), true);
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
  assert.equal(await page.locator('.panel').first().evaluate((el) => getComputedStyle(el).transitionDuration), '0s');
  await page.context().close();
});

test('configuração: recusa loja inválida e indexação incompleta', () => {
  assert.throws(() => render('', { storeUrl: 'https://play.google.com/apps/testing/exemplo' }));
  assert.throws(() => render('', { appStoreUrl: 'https://testflight.apple.com/join/exemplo' }));
  assert.throws(() => render('', { storeUrl: STORE, indexable: true }));
  assert.throws(() => render('', { privacyUrl: '#' }));
});
