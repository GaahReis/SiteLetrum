import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, test } from 'node:test';
import { render } from '../build.mjs';
import { APP_STORE, axe, open, overflow, states, STORE } from './browser.mjs';

const SIZES = [[320, 568], [360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [2560, 1080]];

for (const state of Object.keys(states)) {
  describe(state, () => {
    for (const [width, height] of SIZES) {
      test(`${width}px: sem rolagem lateral e sem violação no axe`, async () => {
        const page = await open(state, { width, height, reducedMotion: 'reduce' });
        assert.equal(await overflow(page), 0);
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
        assert.deepEqual(await axe(page), []);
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
      const small = await page.$$eval('a:not(.seal, .stop), button, summary, .pill, .range', (items) =>
        items
          .map((item) => [item.textContent.trim(), item.getBoundingClientRect().height])
          .filter(([, height]) => height > 0 && height < 44),
      );
      assert.deepEqual(small, []);
      await page.context().close();
    });
  });
}

test('prévia: noindex, botões de download sem link, nenhum desabilitado', async () => {
  const page = await open('preview');
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(), 1);
  assert.equal(await page.locator('main .stores').count(), 5);
  assert.equal(await page.locator('main button.store').count(), 10);
  await page.locator('#baixar').getByRole('button', { name: 'Em breve na App Store' }).click();
  assert.equal(await page.locator('#baixar .soon').textContent(), 'O Letrum ainda não está na App Store. Chega em breve.');
  await page.locator('#baixar').getByRole('button', { name: 'Em breve no Google Play' }).click();
  assert.equal(await page.locator('#baixar .soon').textContent(), 'O Letrum ainda não está no Google Play. Chega em breve.');
  assert.equal((await page.locator('.soon').allTextContents()).filter(Boolean).length, 1);
  assert.equal(await page.locator('button:disabled').count(), 0);
  assert.equal(await page.locator('a.store').count(), 0);
  assert.equal(await page.getByText(/exemplo/i).count(), 0);
  assert.equal(await page.getByText('Privacidade').count(), 0);
  const robots = await page.request.get(new URL('robots.txt', page.url()).href);
  assert.equal(await robots.text(), 'User-agent: *\nAllow: /\n');
  await page.context().close();
});

test('site no ar: indexável antes da loja, com título, descrição e respostas', async () => {
  const config = JSON.parse(await readFile(new URL('../site.config.json', import.meta.url), 'utf8'));
  const html = render(await readFile(new URL('../src/index.html', import.meta.url), 'utf8'), config);
  assert.equal(config.indexable, true);
  assert.doesNotMatch(html, /noindex/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${config.siteUrl}">`));
  const title = /<title>(.*?)<\/title>/.exec(html)[1];
  const description = /<meta name="description" content="(.*?)">/.exec(html)[1];
  assert.ok(title.length <= 60, `${title.length}`);
  assert.ok(description.length >= 110 && description.length <= 160, `${description.length}`);
  const graph = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)[1])['@graph'];
  assert.deepEqual(graph.map((item) => item['@type']), ['Organization', 'WebSite', 'MobileApplication', 'FAQPage']);
  assert.ok(graph[3].mainEntity.every(({ acceptedAnswer }) => acceptedAnswer.text.length > 20));
});

test('publicado: indexável, com loja, rodapé, mapa do site e dados estruturados', async () => {
  const page = await open('published');
  assert.equal(await page.locator('meta[name=robots][content*=noindex]').count(), 0);
  assert.equal(await page.locator(`main a[href="${STORE}"]`).count(), 5);
  assert.equal(await page.locator(`main a[href="${APP_STORE}"]`).count(), 5);
  assert.equal(await page.getByRole('link', { name: 'Enviar e-mail ao suporte' }).count(), 1);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://example.com/');
  const file = async (name) => (await page.request.get(new URL(name, page.url()).href)).text();
  assert.match(await file('robots.txt'), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
  assert.match(await file('sitemap.xml'), /<loc>https:\/\/example\.com\/<\/loc><lastmod>\d{4}-\d\d-\d\d</);
  const [organization, , app, faq] = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  assert.equal(app['@type'], 'MobileApplication');
  assert.equal(app.installUrl, STORE);
  assert.deepEqual(app.sameAs, [STORE, APP_STORE]);
  assert.deepEqual(organization.sameAs, ['https://www.instagram.com/exemplo/']);
  assert.equal(app.publisher['@id'], organization['@id']);
  const logo = await page.request.get(new URL(organization.logo.replace('https://example.com/', ''), page.url()).href);
  assert.equal(logo.status(), 200);
  for (const place of ['banner', 'contentinfo']) {
    assert.equal(await page.getByRole(place).getByRole('link', { name: 'Instagram' }).getAttribute('href'), 'https://www.instagram.com/exemplo/');
  }
  assert.equal(app.aggregateRating, undefined);
  assert.deepEqual(app.offers, { '@type': 'Offer', price: '0', priceCurrency: 'BRL' });
  assert.match(faq.mainEntity.find(({ name }) => name === 'O Letrum é grátis?').acceptedAnswer.text, /totalmente grátis/);
  const visible = await page.locator('summary').allTextContents();
  assert.deepEqual(faq.mainEntity.map(({ name }) => name), visible.map((text) => text.trim()));
  await page.context().close();
});

test('Ler junto: página própria, com título, descrição, dados estruturados e caminho de volta', async () => {
  const page = await open('published');
  const link = page.locator('#ler-junto').getByRole('link', { name: 'Como funciona a leitura conjunta sem spoiler' });
  await link.scrollIntoViewIfNeeded();
  const colors = await link.evaluate((el) => [el, el.previousElementSibling].map((item) => getComputedStyle(item).color));
  assert.equal(colors[0], colors[1]);
  await link.click();
  await page.getByRole('heading', { level: 1, name: 'Leitura conjunta sem spoiler' }).waitFor();
  const title = await page.title();
  const description = await page.locator('meta[name=description]').getAttribute('content');
  assert.ok(title.length <= 60, `${title.length}`);
  assert.ok(description.length >= 110 && description.length <= 160, `${description.length}`);
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://example.com/ler-junto.html');
  assert.equal(await page.locator('main a.store').count(), 4);
  const [self, crumbs, faq] = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  assert.equal(self['@type'], 'WebPage');
  assert.equal(self.about['@id'], 'https://example.com/#app');
  assert.deepEqual(crumbs.itemListElement.map(({ item }) => item), ['https://example.com/', 'https://example.com/ler-junto.html']);
  assert.deepEqual(faq.mainEntity.map(({ name }) => name), (await page.locator('summary').allTextContents()).map((text) => text.trim()));
  const file = async (name) => (await page.request.get(new URL(name, page.url()).href)).text();
  assert.match(await file('sitemap.xml'), /<loc>https:\/\/example\.com\/ler-junto\.html<\/loc>/);
  const summary = await file('llms.txt');
  assert.doesNotMatch(summary, /\{\{|<!--|ainda não foi lançado/);
  for (const [, url] of summary.matchAll(/\((https:[^)]+)\)/g)) {
    assert.equal((await page.request.get(new URL(url.replace('https://example.com/', './'), page.url()).href)).status(), 200, url);
  }
  await page.getByRole('link', { name: 'Experimentar o Ler junto' }).click();
  await page.waitForURL(/\/#ler-junto$/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('Ler junto: antes do lançamento, os botões das lojas respondem e as cenas aparecem inteiras', async () => {
  const page = await open('preview');
  await page.goto(new URL('ler-junto.html', page.url()).href);
  for (const place of ['.hero', '#baixar']) {
    await page.locator(place).getByRole('button', { name: 'Em breve na App Store' }).click();
    assert.equal(await page.locator(`${place} .soon`).textContent(), 'O Letrum ainda não está na App Store. Chega em breve.');
  }
  assert.equal(await page.locator('.soon:not(:empty)').count(), 1);
  assert.equal(await page.locator('.scene .phone:visible').count(), 6);
  await page.getByRole('link', { name: 'Terminei o capítulo 8' }).click();
  assert.match(page.url(), /#abre$/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('Ler junto: sem rolagem lateral, sem violação no axe e com alvos de 44 px, nos dois estados', async () => {
  for (const state of Object.keys(states)) {
    const page = await open(state, { reducedMotion: 'reduce' });
    await page.goto(new URL('ler-junto.html', page.url()).href);
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      assert.equal(await overflow(page), 0, `${state} em ${width}`);
      assert.deepEqual(await axe(page), [], `${state} em ${width}`);
    }
    await page.setViewportSize({ width: 360, height: 740 });
    const small = await page.$$eval('main a, main button, summary, footer a', (items) =>
      items.map((item) => [item.textContent.trim(), item.getBoundingClientRect().height]).filter(([, height]) => height > 0 && height < 44),
    );
    assert.deepEqual(small, []);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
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

test('teclado: o primeiro Tab leva ao atalho de conteúdo', async () => {
  const page = await open('preview');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Pular para o conteúdo');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'conteudo');
  await page.context().close();
});

test('sem JavaScript: as cenas, os dois telefones e as respostas continuam na página', async () => {
  for (const width of [320, 1440]) {
    const page = await open('preview', { width, javaScriptEnabled: false });
    assert.equal(await page.locator('.menu a:visible').count(), width < 1024 ? 6 : 5);
    const steps = page.locator('.step__stage');
    for (let i = 0; i < (await steps.count()); i += 1) assert.equal(await steps.nth(i).isVisible(), true);
    assert.equal(await page.locator('.pair__one:visible').count(), width < 700 ? 5 : 6);
    assert.equal(await page.getByText('EU SABIA QUE TINHA').first().isVisible(), true);
    assert.equal(await page.locator('.js-only:visible').count(), 0);
    assert.equal(await page.locator('.menu-button').isVisible(), false);
    await page.locator('summary').first().click();
    assert.equal(await page.locator('details p').first().isVisible(), true);
    assert.equal(await overflow(page), 0);
    await page.context().close();
  }
});

test('zoom de 200%, texto dobrado e imagens ausentes não quebram a página', async () => {
  // 200% of zoom on a 1280 px window leaves 640 CSS pixels.
  const zoomed = await open('preview', { width: 640, height: 450 });
  assert.equal(await overflow(zoomed), 0);
  await zoomed.context().close();

  for (const width of [390, 1440]) {
    const largeText = await open('preview', { width });
    await largeText.addStyleTag({ content: 'html { font-size: 200% }' });
    assert.equal(await overflow(largeText), 0);
    await largeText.context().close();
  }

  const noImages = await open('preview', { width: 390, block: /\.(svg|webp|png)$/ });
  assert.equal(await overflow(noImages), 0);
  assert.equal(await noImages.locator('.hero__pick').isVisible(), true);
  await noImages.context().close();
});

test('os ícones do cabeçalho somem quando os do rodapé aparecem, e voltam ao subir', async () => {
  const page = await open('published', { width: 1440 });
  const top = page.locator('.header-social');
  assert.equal(await top.isVisible(), true);
  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  await top.waitFor({ state: 'hidden' });
  assert.equal(await page.locator('.site-footer [aria-label^=Instagram]').isVisible(), true);
  await page.locator('#biblioteca').scrollIntoViewIfNeeded();
  await top.waitFor({ state: 'visible' });
  await page.context().close();
});

test('ofertas: Telegram e Amazon levam ao endereço certo, e o link de afiliado se identifica', async () => {
  for (const width of [1440, 390]) {
    const page = await open('published', { width });
    const { amazonUrl, telegramUrl } = states.published;
    const footer = page.getByRole('contentinfo');
    const tops = await page.getByRole('banner').locator('.brand, .button--icon').evaluateAll((all) => all.map((el) => { const box = el.getBoundingClientRect(); return Math.round(box.top + box.height / 2); }));
    assert.equal(tops.length, 4);
    assert.ok(Math.max(...tops) - Math.min(...tops) < 3, `ícones do cabeçalho em ${width}: ${tops}`);
    assert.equal(await page.getByRole('banner').getByRole('link', { name: 'Grupo de ofertas no Telegram' }).getAttribute('href'), telegramUrl);
    assert.equal(await footer.getByRole('link', { name: 'Grupo de ofertas no Telegram' }).getAttribute('href'), telegramUrl);
    assert.equal(await page.locator('main').getByRole('link', { name: 'Entre para o grupo de ofertas' }).getAttribute('href'), telegramUrl);
    const shop = page.locator('a[href*="amazon"]');
    assert.equal(await shop.count(), 3);
    for (const link of await shop.all()) {
      assert.equal(await link.getAttribute('href'), amazonUrl);
      assert.equal(await link.getAttribute('rel'), 'sponsored');
      assert.match(await link.evaluate((el) => el.getAttribute('aria-label') ?? el.textContent), /link de (afiliado|associado)/i);
    }
    assert.equal(await page.getByText('Estes são links de afiliado: podemos receber uma comissão pelas suas compras, sem custo extra para você.').isVisible(), true);
    const icons = await footer.locator('.button--icon').evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().top)));
    assert.equal(icons.length, 4);
    assert.equal(new Set(icons).size, 1);
    assert.equal(await overflow(page), 0);
    await page.goto(new URL('contato.html', page.url()).href);
    assert.equal(await page.getByRole('link', { name: 'Entre para o grupo de ofertas' }).getAttribute('href'), telegramUrl);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});

test('contato: a mensagem chega pronta ao e-mail, sem o site guardar nada', async () => {
  const page = await open('published', { width: 390 });
  await page.getByRole('contentinfo').getByRole('link', { name: 'Fale conosco' }).click();
  await page.getByRole('heading', { level: 1, name: 'Fale conosco' }).waitFor();
  await page.getByRole('button', { name: 'Menu' }).click();
  assert.deepEqual(await page.locator('.menu a:visible').allTextContents(), ['Como funciona', 'Sessão', 'Ler junto', 'Biblioteca', 'Dúvidas', 'Contato', 'Baixar o app']);
  assert.deepEqual(await page.locator('.menu [aria-current=page]').allTextContents(), ['Contato']);
  await page.keyboard.press('Escape');
  assert.equal(await overflow(page), 0);
  assert.deepEqual(await axe(page), []);
  await page.evaluate(() => { window.open = (url) => { window.opened = url; }; });
  const send = page.getByRole('button', { name: 'Enviar pelo Gmail' });
  await send.click();
  assert.equal(await page.evaluate(() => window.opened), undefined);
  await page.getByLabel('Nome').fill('Ana & Lia');
  await page.getByLabel('E-mail').fill('ana@example.com');
  await page.getByLabel('Assunto').fill('Dúvida: 100%?');
  await page.getByLabel('Mensagem').fill('Olá!\nTudo bem?');
  await send.click();
  const url = new URL(await page.evaluate(() => window.opened));
  assert.equal(url.origin, 'https://mail.google.com');
  assert.equal(url.searchParams.get('to'), 'contato@example.com');
  assert.equal(url.searchParams.get('su'), 'Dúvida: 100%?');
  assert.equal(url.searchParams.get('body'), 'Olá!\r\nTudo bem?\r\n\r\nAna & Lia\r\nana@example.com');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('link', { name: 'Biblioteca' }).click();
  await page.waitForURL(/\/#biblioteca$/);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('beta: um link em site.config.json vira o botão da página', () => {
  const html = render('<!-- stores -->', { betaUrl: 'https://example.com/beta' });
  assert.match(html, /href="https:\/\/example\.com\/beta"[^>]*>Participar do beta</);
  assert.match(render('<!-- stores -->', {}), /Em breve/);
});

test('configuração: recusa loja inválida e indexação incompleta', () => {
  assert.throws(() => render('', { storeUrl: 'https://play.google.com/apps/testing/exemplo' }));
  assert.throws(() => render('', { appStoreUrl: 'https://testflight.apple.com/join/exemplo' }));
  assert.throws(() => render('', { indexable: true }));
  assert.throws(() => render('', { storeUrl: STORE, siteUrl: 'https://example.com/', indexable: true }));
  assert.throws(() => render('', { privacyUrl: '#' }));
  assert.throws(() => render('', { amazonUrl: 'https://www.amazon.com.br' }));
});

test('estilos, script e imagens levam a versão no endereço, para o navegador não misturar publicações', async () => {
  const page = await open('preview', { width: 1440 });
  const files = await page.$$eval('img[src], script[src], link[rel=stylesheet]', (all) => all.map((el) => el.getAttribute('src') ?? el.getAttribute('href')));
  const versions = new Set(files.map((file) => /\?v=([0-9a-f]{10})$/.exec(file)?.[1]));
  assert.ok(files.length > 50);
  assert.equal(versions.size, 1);
  assert.ok(!versions.has(undefined));
  await page.context().close();
});

test('o menu cabe em uma linha em tablets e computadores', async () => {
  for (const [width, height] of [[768, 130], [1024, 96], [1200, 96], [1440, 96]]) {
    const page = await open('published', { width });
    assert.equal(await page.locator('.menu ul').evaluate((list) => list.offsetHeight), 44, `menu em ${width}`);
    const header = await page.locator('.site-header').evaluate((element) => element.offsetHeight);
    assert.ok(header < height, `cabeçalho em ${width}: ${header}`);
    await page.context().close();
  }
});

test('no computador, a abertura cabe na primeira tela, com o livro escolhido e o botão', async () => {
  for (const [width, height] of [[1024, 650], [1280, 640], [1366, 650], [1536, 730], [1691, 821], [1920, 950], [2030, 985], [2537, 1231]]) {
    const page = await open('preview', { width });
    await page.setViewportSize({ width, height });
    const place = await page.evaluate(() => {
      const box = (selector) => document.querySelector(selector).getBoundingClientRect();
      return { button: box('.hero__pick .button').bottom, stores: box('.hero .stores').bottom, note: box('.marina__says').top };
    });
    assert.ok(place.button <= height - 16, `Começar a ler em ${width}×${height}: ${place.button}`);
    assert.ok(place.stores <= place.note, `lojas sobre o recado em ${width}×${height}`);
    await page.context().close();
  }
});

test('no computador, a Biblioteca mostra título, filtros e capas inteiras em uma tela', async () => {
  for (const [width, height] of [[1024, 768], [1366, 650], [1536, 730], [1691, 821], [2030, 865], [2030, 985]]) {
    const page = await open('preview', { width });
    await page.setViewportSize({ width, height });
    const place = await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.querySelector('#biblioteca').scrollIntoView();
      const books = [...document.querySelectorAll('.shelf li')].filter((book) => book.checkVisibility());
      return {
        header: document.querySelector('.site-header').getBoundingClientRect().bottom,
        title: document.querySelector('#titulo-biblioteca').getBoundingClientRect().top,
        books: Math.max(...books.map((book) => book.getBoundingClientRect().bottom)),
      };
    });
    assert.ok(place.title >= place.header, `título em ${width}×${height}`);
    assert.ok(place.books <= height, `livros em ${width}×${height}: ${place.books}`);
    await page.context().close();
  }
});

test('no computador, avaliação, conquistas, dúvidas e fechamento cabem em uma tela', async () => {
  for (const [width, height] of [[1366, 700], [1536, 730], [1691, 821], [2030, 860], [2030, 985]]) {
    const page = await open('preview', { width });
    await page.setViewportSize({ width, height });
    const sizes = await page.evaluate(() => {
      const room = innerHeight - document.querySelector('.site-header').offsetHeight;
      const tall = (first, last = first) => last.getBoundingClientRect().bottom - first.getBoundingClientRect().top;
      const $ = (selector) => document.querySelector(selector);
      return [
        ['avaliação', tall($('[data-step=review] .step__text').firstElementChild, $('[data-step=review] .step__text').lastElementChild)],
        ['conquistas', tall($('#conquistas'))],
        ['dúvidas', tall($('#titulo-duvidas'), $('.faq__contact') ?? $('.faq__columns'))],
        ['fechamento', tall($('#baixar'))],
      ].map(([name, size]) => ({ name, size, room }));
    });
    for (const { name, size, room } of sizes) assert.ok(size <= room, `${name} em ${width}×${height}: ${size} de ${room}`);
    await page.context().close();
  }
});
