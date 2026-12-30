import assert from 'node:assert/strict';
import { test } from 'node:test';
import { axe, open, overflow, settle } from './browser.mjs';

// Moves the middle of a scene to a height of the window (0 is the top, 1 the bottom).
const scrollTo = async (page, selector, at = 0.5) => {
  await page.evaluate(([target, place]) => {
    const box = document.querySelector(target).getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top + box.height / 2 - window.innerHeight * place, behavior: 'instant' });
  }, [selector, at]);
  await settle(page);
};
const texts = (page, name) => page.locator(`[data-b="${name}"]`).evaluateAll((all) => [...new Set(all.map((el) => el.textContent))]);

test('o livro e o tempo escolhidos aparecem iguais em todas as cenas', async () => {
  for (const width of [390, 1440]) {
    const page = await open('preview', { width });
    const books = await page.locator('[name=book]').evaluateAll((all) => all.map((el) => el.value));
    assert.equal(books.length, 6);
    for (const [index, book] of books.entries()) {
      const minutes = [5, 10, 20, 30, 60, 20][index];
      await page.locator(`[name=book][value="${book}"]`).check();
      await page.locator(`[name=minutes][value="${minutes}"]`).check();
      await page.locator('[data-year][aria-busy=false]').waitFor();
      await settle(page);
      assert.equal((await texts(page, 'title')).length, 1, book);
      assert.deepEqual(await texts(page, 'minutes'), [String(minutes)]);
      assert.deepEqual(await texts(page, 'hours'), [String(Math.round((minutes * 365) / 60))]);
      const [start, now, total] = [await texts(page, 'page'), await texts(page, 'pageNow'), await texts(page, 'total')].map(([text]) => Number(text));
      assert.equal(now - start, Number((await texts(page, 'pagesRead'))[0]));
      assert.ok(now < total);
      const covers = await page.locator('[data-cover]').evaluateAll((all) => [...new Set(all.map((el) => el.getAttribute('src')))]);
      assert.equal(covers.length, 1);
      assert.match(covers[0], new RegExp(`-${book}\\.webp\\?v=\\w+$`));
      assert.equal(await page.locator('.phrases:visible').count(), 1);
      assert.equal(await page.locator('.hero .book__face').nth(index).evaluate((el) => el.checkVisibility()), true);
      const finished = await page.locator(`#biblioteca [data-slug="${book}"]`).getAttribute('data-status');
      assert.equal(finished, 'finished');
      assert.equal(await page.locator('#biblioteca .shelf__title:visible').count(), 4);
      assert.equal(await overflow(page), 0);
    }
    const missing = await page.$$eval('img', (all) => all.filter((el) => el.complete && !el.naturalWidth).map((el) => el.src));
    assert.deepEqual(missing, []);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});

test('voltar a rolagem desfaz a cena, e o telefone acompanha o texto', async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open('preview', { width, height });
    const on = () => page.locator('#rotina .step.is-on').getAttribute('data-step');
    const goal = page.locator('[data-goal-read]');
    const target = width > 900 ? '.step__text' : '.step__stage';
    await scrollTo(page, `[data-step=goal] ${target}`, 0.5);
    const middle = Number(await goal.textContent());
    if (width > 900) assert.equal(await on(), 'goal');
    await scrollTo(page, `[data-step=streak] ${target}`, 0.4);
    assert.equal(await goal.textContent(), '20');
    if (width > 900) {
      assert.equal(await on(), 'streak');
      assert.equal(await page.locator('#rotina .step__stage:visible').count() <= 2, true);
    }
    await scrollTo(page, `[data-step=goal] ${target}`, 0.5);
    assert.equal(Number(await goal.textContent()), middle);
    await scrollTo(page, `[data-step=goal] ${target}`, 1.3);
    assert.equal(await goal.textContent(), '0');
    await page.context().close();
  }
});

test('sequência: os textos do escudo são os do app e nunca aparece dia perdido', async () => {
  const page = await open('preview');
  const seen = new Set();
  for (let at = 1.4; at > 0.1; at -= 0.04) {
    await scrollTo(page, '[data-step=streak] .step__text', at);
    seen.add(await page.locator('[data-shield-text]').textContent());
  }
  assert.deepEqual([...seen], ['Você tem 3 dias de descanso.', 'Restam 2 dias de descanso.', 'Resta 1 dia de descanso.', 'Você tem 3 dias de descanso.'].filter((text, index, all) => all.indexOf(text) === index));
  assert.equal(await page.locator('[data-streak-count]').textContent(), '6');
  await page.context().close();
});

test('modalidades, metas e cronômetro respondem', async () => {
  const page = await open('preview', { width: 390 });
  const start = page.locator('[data-b=modeStart]');
  for (const [mode, label] of [['Pomodoro', 'Iniciar Pomodoro'], ['Páginas', 'Ler 16 páginas'], ['Livre', 'Iniciar leitura'], ['Despertador', 'Ler até 22:00'], ['Tempo', 'Ler por 20 min']]) {
    await page.getByRole('radio', { name: mode, exact: true }).check();
    assert.equal(await start.textContent(), label);
  }
  await page.getByRole('radio', { name: '24 livros' }).check();
  assert.equal(await page.locator('[data-case] li').count(), 24);
  assert.equal(await page.locator('[data-year-goal]').textContent(), '3 de 24 livros no ano');
  assert.equal(await page.locator('[data-year-goal-done]').textContent(), '4 de 24 livros no ano');
  await page.getByRole('radio', { name: '6 livros' }).check();
  assert.equal(await page.locator('[data-case] li').count(), 6);

  await page.getByRole('button', { name: 'Iniciar leitura' }).click();
  await page.waitForFunction(() => document.querySelector('[data-clock]').textContent === '00:01');
  await page.getByRole('button', { name: 'Pausar' }).click();
  const clock = await page.locator('[data-clock]').textContent();
  await scrollTo(page, '[data-step=done] .step__stage');
  await scrollTo(page, '[data-step=timer] .step__stage');
  assert.equal(await page.locator('[data-clock]').textContent(), clock);
  assert.equal(await page.getByRole('button', { name: 'Retomar' }).count(), 1);
  await page.context().close();
});

test('som: só carrega depois do clique, toca, pausa e avisa quando falha', async () => {
  const page = await open('preview');
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await scrollTo(page, '[data-step=done] .step__text');
  await page.getByRole('radio', { name: 'Lareira' }).check();
  assert.deepEqual(requests.filter((url) => url.endsWith('.mp3')), []);
  await page.getByRole('button', { name: 'Ouvir Lareira' }).click();
  await page.locator('[data-now]', { hasText: 'Lareira, tocando' }).waitFor();
  await page.getByRole('radio', { name: 'Piano' }).check();
  await page.locator('[data-now]', { hasText: 'Piano, tocando' }).waitFor();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-sound-error]').textContent(), '');
  await page.getByRole('button', { name: 'Pausar Piano' }).click();
  assert.equal(await page.locator('[data-play]').getAttribute('aria-pressed'), 'false');
  assert.deepEqual([...new Set(requests.filter((url) => url.endsWith('.mp3')).map((url) => url.split('/').pop()))], ['fireplace.mp3', 'piano.mp3']);
  await page.context().close();

  const offline = await open('preview', { block: /\.mp3$/ });
  await offline.getByRole('button', { name: 'Ouvir Chuva' }).click();
  await offline.getByText('Não foi possível tocar o som. Tente de novo.').waitFor();
  assert.equal(await offline.locator('[data-play]').getAttribute('aria-pressed'), 'false');
  await offline.context().close();
});

test('anotação, avaliação e compartilhamento usam as mesmas escolhas', async () => {
  const page = await open('preview', { width: 390 });
  await page.locator('.phrases:visible label').nth(1).click();
  const phrase = await page.locator('.phrases:visible label').nth(1).textContent();
  assert.equal((await page.locator('[data-quote]').textContent()).trim(), phrase.trim());
  await page.getByLabel('Seu comentário').fill('<b>Que medo!</b>');
  assert.equal(await page.locator('[data-comment]').textContent(), '<b>Que medo!</b>');
  await page.getByRole('radio', { name: 'Azul' }).check();
  assert.equal(await page.locator('[data-marker-name]').textContent(), 'Azul');

  await page.getByRole('radio', { name: 'Tradutor' }).check();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('[data-original]').isVisible(), true);
  assert.equal(await page.locator('[data-b=word]').isVisible(), false);

  const review = page.locator('[data-step=review]');
  const rating = review.locator('[data-rating-value]');
  assert.equal(await rating.textContent(), '4,5 de 5 estrelas');
  for (const [star, value] of [[5, '5'], [5, '4,5'], [3, '3'], [3, '2,5'], [3, '3'], [1, '1'], [1, '1']]) {
    await review.locator(`[name=rating][value="${star}"]`).click();
    assert.equal(await rating.textContent(), `${value} de 5 estrelas`);
    assert.equal(await review.locator('[data-stars]').getAttribute('aria-label'), `${value} de 5 estrelas`);
  }
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  assert.equal(await rating.textContent(), '1,5 de 5 estrelas');
  assert.match((await texts(page, 'review')).join(), /^Não me pegou desta vez/);
  await review.getByRole('checkbox', { name: 'Surtei' }).check();
  await review.getByRole('checkbox', { name: 'Chorei' }).uncheck();
  assert.match(await page.locator('[data-reactions]').textContent(), /Surtei/);
  assert.doesNotMatch(await page.locator('[data-reactions]').textContent(), /Chorei/);
  const chosen = review.getByRole('checkbox', { checked: true });
  while (await chosen.count()) await chosen.first().uncheck();
  assert.equal(await page.locator('[data-reactions]').textContent(), 'Nenhuma reação escolhida');

  const story = page.locator('.phone--story');
  await page.getByRole('radio', { name: 'Resenha' }).check();
  await page.getByRole('radio', { name: 'Noite', exact: true }).check();
  await page.waitForTimeout(400);
  assert.equal(await story.getByText('Onde parei').isVisible(), false);
  assert.equal(await story.getByText(/^Não me pegou/).isVisible(), true);
  assert.equal(await story.getAttribute('data-ground'), 'night');
  assert.deepEqual(await axe(page), []);
  await page.context().close();
});

test('ler junto: o comentário espera o capítulo, e no celular cada pessoa tem a sua parte', async () => {
  const page = await open('preview');
  const you = page.locator('[data-step=duo-reveal] .pair__you');
  await scrollTo(page, '[data-step=duo-pace] .step__text');
  const ahead = page.locator('[data-step=duo-pace] .pair__you');
  await ahead.getByText('1 comentário no capítulo').waitFor({ timeout: 5000 });
  assert.equal(await ahead.getByText('EU SABIA').count(), 0);
  await scrollTo(page, '[data-step=duo-reveal] .step__text', 0.3);
  await page.waitForTimeout(400);
  assert.equal(await you.getByText('EU SABIA QUE TINHA ALGUMA COISA ERRADA COM ELE!').isVisible(), true);
  assert.equal(await you.getByText('PRECISO CONVERSAR COM VOCÊ AGORA!').isVisible(), true);
  await page.context().close();

  const phone = await open('preview', { width: 390, height: 844 });
  // On a narrow screen both parts stay in place, one below the other, each with who did what.
  for (const [step, captions] of Object.entries({ 'duo-invite': ['Você convida', 'Thata aceita'], 'duo-pace': ['Thata comenta', 'Você recebe só o aviso'], 'duo-reveal': ['Você lê e responde'] })) {
    const parts = phone.locator(`[data-step=${step}] .pair__one:visible`);
    for (const at of [0.8, 0.5, 0.1]) {
      await scrollTo(phone, `[data-step=${step}] .pair`, at);
      const seen = await parts.evaluateAll((all) => all.map((el) => ({ top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom, text: el.querySelector('.pair__does').textContent })).sort((a, b) => a.top - b.top));
      assert.deepEqual(seen.map(({ text }) => text), captions);
      if (seen[1]) assert.ok(seen[1].top >= seen[0].bottom);
    }
  }
  assert.equal(await overflow(phone), 0);
  await phone.context().close();
});

test('biblioteca: cada filtro mostra os livros daquele status', async () => {
  const page = await open('preview', { width: 390 });
  const library = page.locator('#biblioteca');
  const filter = (name) => library.getByRole('radio', { name }).check();
  const titles = () => library.locator('.shelf__title:visible').allTextContents();
  assert.equal((await titles()).length, 4);
  assert.equal(await library.getByText('Concluído hoje').isVisible(), true);
  assert.equal(await library.getByText('Lido 2 vezes').isVisible(), true);
  await filter('Pausados');
  assert.deepEqual(await titles(), ['Moby Dick']);
  await filter('Lendo');
  assert.deepEqual(await titles(), ['Um estudo em vermelho']);
  await filter('Favoritos');
  assert.equal((await titles()).length, 2);
  await filter('Abandonados');
  assert.equal(await library.getByText('Nenhum livro em “Abandonados”').isVisible(), true);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('biblioteca: um livro abre o painel, e salvar o leva para o filtro do novo status', async () => {
  for (const width of [1440, 390]) {
    const page = await open('preview', { width });
    const library = page.locator('#biblioteca');
    const sheet = page.getByRole('dialog');
    const titles = () => library.locator('.shelf__title:visible').allTextContents();
    const book = (name) => library.getByRole('button', { name: `${name}: mudar status` });
    await book('Drácula').click();
    assert.equal(await sheet.getByRole('heading').textContent(), 'Drácula');
    assert.equal(await sheet.getByText('420 páginas').isVisible(), true);
    assert.equal(await sheet.getByRole('radio', { name: 'Lido' }).isChecked(), true);
    assert.deepEqual(await axe(page), []);
    assert.ok(await sheet.evaluate((el) => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth), `painel inteiro em ${width}`);
    await sheet.getByRole('radio', { name: 'Abandonado' }).check();
    await page.keyboard.press('Escape');
    assert.equal((await titles()).length, 4);
    await book('Drácula').click();
    await sheet.getByRole('radio', { name: 'Abandonado' }).check();
    await sheet.getByRole('radio', { name: 'E-book' }).check();
    await sheet.getByRole('button', { name: 'Salvar' }).click();
    assert.equal(await sheet.isVisible(), false);
    assert.deepEqual(await titles(), ['Drácula']);
    assert.equal(await library.getByRole('radio', { name: 'Abandonados' }).isChecked(), true);
    assert.equal(await book('Drácula').evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press('Enter');
    assert.equal(await sheet.getByRole('radio', { name: 'E-book' }).isChecked(), true);
    await sheet.getByRole('radio', { name: 'Lido' }).check();
    await page.keyboard.press('Enter');
    assert.equal((await titles()).length, 4);
    assert.equal(await library.getByText('Lido 2 vezes').isVisible(), true);
    await library.getByRole('radio', { name: 'Lendo' }).check();
    await book('Um estudo em vermelho').click();
    await sheet.getByRole('button', { name: 'Fechar' }).click();
    assert.equal(await sheet.isVisible(), false);
    assert.deepEqual(page.problems, []);
    await page.context().close();
  }
});

test('movimento reduzido: tudo pronto, sem transição e com as partes do Ler junto', async () => {
  const page = await open('preview', { width: 390, reducedMotion: 'reduce' });
  await settle(page);
  assert.equal(await page.locator('[data-goal-read]').textContent(), '20');
  assert.equal(await page.locator('.pair__one:visible').count(), 5);
  await page.locator('[name=minutes][value="60"]').check();
  assert.match(await page.locator('.time__sum').textContent(), /365 horas/);
  assert.equal(await page.locator('.sheet__month').textContent(), 'Dezembro');
  const moving = await page.$$eval('main *', (all) => all.filter((el) => parseFloat(getComputedStyle(el).transitionDuration) > 0.01).length);
  assert.equal(moving, 0);
  await page.context().close();
});

test('eventos: nunca levam o que a pessoa escreveu, e nada sai da página', async () => {
  const page = await open('preview', { width: 390 });
  await page.evaluate(() => {
    window.events = [];
    document.addEventListener('letrum:demo', ({ detail }) => window.events.push(detail));
  });
  const posts = [];
  page.on('request', (request) => { if (request.method() !== 'GET') posts.push(request.url()); });
  await page.locator('[name=book][value=dracula]').check({ force: true });
  await page.locator('[name=minutes][value="30"]').check();
  await page.getByRole('radio', { name: 'Livre', exact: true }).check();
  await page.getByRole('button', { name: 'Iniciar leitura' }).click();
  await page.locator('.phrases:visible label').nth(1).click();
  await page.getByLabel('Seu comentário').fill('segredo');
  await page.getByRole('radio', { name: 'Resenha' }).check();
  const events = await page.evaluate(() => window.events);
  for (const name of ['book_select', 'time_select', 'mode_select', 'session_start', 'note_create', 'share_preview']) {
    assert.ok(events.some((event) => event.name === name), name);
  }
  assert.doesNotMatch(JSON.stringify(events), /segredo|noite|filhos/i);
  assert.deepEqual(posts, []);
  assert.deepEqual(page.problems, []);
  await page.context().close();
});

test('a luz acompanha a história, nos dois sentidos da rolagem', async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await open('preview', { width, height });
    const light = () => page.locator('[data-journey]').getAttribute('data-light');
    const scenes = [['goal', 'paper'], ['timer', 'purple'], ['duo-pace', 'purple'], ['duo-reveal', 'purple'], ['review', 'paper']];
    for (const [scene, expected] of [...scenes, ...scenes.toReversed()]) {
      await scrollTo(page, `[data-step=${scene}] .step__text`);
      assert.equal(await light(), expected, `${width}px, ${scene}`);
    }
    await page.context().close();
  }
});

test('o selo do comentário abre no capítulo 8 e fecha na volta', async () => {
  const page = await open('preview');
  const isOpen = () => page.locator('[data-seal]').evaluate((el) => el.classList.contains('is-open'));
  assert.equal(await isOpen(), false);
  await scrollTo(page, '[data-step=review] .step__text');
  assert.equal(await isOpen(), true);
  await scrollTo(page, '[data-step=duo-invite] .step__text');
  assert.equal(await isOpen(), false);
  await page.context().close();
});

test('a linha do tempo tem um ponto para cada parte, e cada um acende quando ela chega', async () => {
  const page = await open('preview');
  const reached = () => page.locator('.stop.is-reached').evaluateAll((all) => all.map((stop) => stop.dataset.label));
  assert.deepEqual(await reached(), []);
  const places = await page.locator('.stop, .seal').evaluateAll((all) => all.map((stop) => stop.getBoundingClientRect().left).sort((a, b) => a - b));
  assert.equal(places.length, 9);
  assert.ok(places.every((left, index) => !index || left - places[index - 1] >= 36), places.join());
  await page.locator('.stop[data-label=Conquistas]').click();
  await settle(page);
  assert.deepEqual(await reached(), ['Seu tempo', 'Metas', 'Sessão', 'Anotações', 'Avaliação', 'Conquistas']);
  await scrollTo(page, '#tempo');
  assert.deepEqual(await reached(), ['Seu tempo']);
  await page.context().close();
});

test('experimentar novamente recomeça e leva o foco à estante', async () => {
  const page = await open('preview');
  const focused = () => page.evaluate(() => document.activeElement.value);
  await page.locator('[name=book][value=frankenstein]').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal((await texts(page, 'title')).join(), 'Alice no País das Maravilhas');
  await page.locator('[name=minutes][value="60"]').check();
  await page.getByLabel('Seu comentário').fill('teste');
  await page.getByRole('link', { name: 'Experimentar novamente' }).click();
  await page.waitForFunction(() => window.scrollY < 300);
  assert.equal(await focused(), 'frankenstein');
  assert.deepEqual(await texts(page, 'minutes'), ['20']);
  assert.equal(await page.locator('[data-comment]').textContent(), '');
  await page.context().close();
});

test('o menu mostra onde a pessoa está', async () => {
  const page = await open('preview');
  const current = () => page.locator('.menu [aria-current]').allTextContents();
  assert.deepEqual(await current(), []);
  await scrollTo(page, '[data-step=note] .step__text');
  assert.deepEqual(await current(), ['Sessão']);
  await scrollTo(page, '[data-step=duo-pace] .step__text');
  assert.deepEqual(await current(), ['Ler junto']);
  await scrollTo(page, '[data-step=share] .step__text');
  assert.deepEqual(await current(), []);
  await page.context().close();
});

test('o calendário vira de janeiro a dezembro e o total de horas chega ao fim', async () => {
  const page = await open('preview');
  assert.equal(await page.locator('.sheet__month').textContent(), 'Dezembro');
  await page.evaluate(() => {
    window.months = [];
    new MutationObserver(() => {
      const month = document.querySelector('.wall__pages .sheet:last-child .sheet__month').textContent;
      if (window.months.at(-1) !== month) window.months.push(month);
    }).observe(document.querySelector('.wall__pages'), { childList: true });
  });
  await page.locator('[name=minutes][value="30"]').check();
  await page.locator('[name=minutes][value="60"]').check();
  await page.locator('[data-year][aria-busy=false]').waitFor();
  const months = await page.evaluate(() => window.months);
  assert.deepEqual(months.slice(-12), ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']);
  assert.equal(await page.locator('.sheet').count(), 1);
  assert.equal(await page.locator('.sheet .is-read').count(), 31);
  assert.match(await page.locator('.time__sum').textContent(), /cerca de 365 horas/);
  await page.context().close();
});

test('modos: o número fica em uma linha e o botão cabe no telefone', async () => {
  for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1280, 640], [1440, 900], [1920, 1080]]) {
    const page = await open('preview', { width, height });
    await scrollTo(page, '[data-step=mode] .step__stage');
    for (const minutes of [5, 60]) {
      await page.locator(`[name=minutes][value="${minutes}"]`).check();
      for (const mode of await page.locator('[name=mode]').evaluateAll((items) => items.map((item) => item.value))) {
        await page.locator(`[name=mode][value=${mode}]`).check();
        const problem = await page.locator('[data-step=mode] .phone').evaluate(async (phone) => {
          await Promise.all(document.getAnimations().map((item) => item.finished.catch(() => {})));
          const app = phone.querySelector('.app').getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(phone.querySelector('.mode__value'));
          const lines = new Set([...range.getClientRects()].map((box) => Math.round(box.bottom / 40)));
          const value = range.getBoundingClientRect();
          const button = phone.querySelector('.button').getBoundingClientRect();
          const inside = phone.getBoundingClientRect();
          if (value.left < app.left + 8 || value.right > app.right - 8) return 'número largo demais';
          if (button.bottom > inside.bottom - 12) return 'botão cortado';
          return lines.size > 2 ? 'número em mais de uma linha' : '';
        });
        assert.equal(problem, '', `${width}px, ${mode}, ${minutes} min`);
      }
    }
    await page.context().close();
  }
});

test('troca de cena: nunca há duas telas visíveis no mesmo telefone', async () => {
  const page = await open('preview');
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 900; y < height; y += 150) {
    const screens = await page.evaluate((top) => {
      scrollTo({ top, behavior: 'instant' });
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
        done([...document.querySelectorAll('.story')].map((story) => [...story.querySelectorAll('.step__stage')]
          .filter((stage) => getComputedStyle(stage).visibility === 'visible').length));
      })));
    }, y);
    for (const count of screens) assert.ok(count <= 1, `${count} telas em ${y}px`);
  }
  await page.context().close();
});

test('selecionar o texto não cobre as linhas vizinhas', async () => {
  const page = await open('preview');
  for (const selector of ['h1', '[data-step=timer] .step__text :is(h2, h3)', '[data-step=duo-pace] .step__text :is(h2, h3)']) {
    const color = await page.locator(selector).first().evaluate((el) => getComputedStyle(el, '::selection').backgroundColor);
    assert.match(color, /^rgba\(.+, 0\.\d+\)$/, selector);
  }
  await page.context().close();
});

test('conquistas: escolher mostra nome, raridade e critério, em qualquer largura', async () => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await open('preview', { width });
    await scrollTo(page, '#conquistas');
    assert.equal(await page.locator('.trophy:visible').count(), 1);
    await page.locator('[name=trophy]:checked').focus();
    const seen = new Set();
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('ArrowRight');
      await settle(page);
      assert.equal(await page.locator('.trophy:visible').count(), 1);
      const text = await page.locator('.trophy:visible figcaption').innerText();
      assert.match(text, /(Comum|Incomum|Rara|Épica|Lendária|Cósmica)\. .+/);
      seen.add(text);
      assert.equal(await overflow(page), 0);
    }
    assert.equal(seen.size, 6);
    const small = await page.locator('.trophies__shelf label').evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).filter((box) => box.width < 44 || box.height < 44).length);
    assert.equal(small, 0, `${width}px`);
    await page.context().close();
  }
});

test('conquistas: sem JavaScript, as seis aparecem com o critério', async () => {
  const page = await open('preview', { width: 390, javaScriptEnabled: false });
  assert.equal(await page.locator('.trophy:visible').count(), 6);
  assert.equal(await page.locator('.trophies__shelf:visible').count(), 0);
  await page.context().close();
});

test('as seções usam só dois fundos: página de livro e roxo do app', async () => {
  const page = await open('preview', { width: 1440 });
  const grounds = new Set();
  const collect = async () => {
    const colors = await page.locator('body, header, section, .journey, footer').evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor));
    for (const color of colors) if (color !== 'rgba(0, 0, 0, 0)') grounds.add(color);
  };
  await collect();
  for (const scene of ['timer', 'done', 'duo-pace', 'duo-reveal', 'review']) {
    await scrollTo(page, `[data-step=${scene}] .step__text`, 0.4);
    await page.waitForTimeout(400);
    await collect();
  }
  assert.deepEqual([...grounds].sort(), ['rgb(248, 240, 237)', 'rgb(61, 44, 102)']);
  await page.context().close();
});

test('botões das lojas e opções continuam legíveis com o mouse em cima e ao clicar', async () => {
  const page = await open('preview', { width: 1440 });
  const measure = (el) => {
    const parse = (color) => color.match(/[\d.]+/g).map(Number);
    const solid = (node) => {
      const layers = [];
      for (let at = node; at; at = at.parentElement) {
        const [r, g, b, a = 1] = parse(getComputedStyle(at).backgroundColor);
        if (a) layers.unshift([r, g, b, a]);
        if (a === 1) break;
      }
      return layers.reduce((under, [r, g, b, a]) => [r, g, b].map((v, i) => v * a + under[i] * (1 - a)), [255, 255, 255]);
    };
    const light = (rgb) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (one, two) => {
      const [high, low] = [light(one), light(two)].sort((a, b) => b - a);
      return (high + 0.05) / (low + 0.05);
    };
    const face = el.matches('.pill') ? el.querySelector('span') : el;
    const style = getComputedStyle(face);
    const outside = solid(face.parentElement);
    const line = style.boxShadow === 'none' ? 1 : contrast(parse(style.boxShadow).slice(0, 3), outside);
    return { text: contrast(parse(style.color).slice(0, 3), solid(face)), edge: Math.max(line, contrast(solid(face), outside)) };
  };
  for (const target of await page.locator('.store:visible, #tempo .pill, #rotina .pill:visible, #biblioteca .pill').all()) {
    await target.scrollIntoViewIfNeeded();
    const name = (await target.textContent()).trim();
    const check = async (state) => {
      await page.waitForTimeout(60);
      await page.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running' || one.effect.getTiming().iterations === Infinity || !(one instanceof CSSTransition)));
      const { text, edge } = await target.evaluate(measure);
      assert.ok(text >= 4.5, `${name}, ${state}: texto ${text.toFixed(2)}`);
      assert.ok(edge >= 3, `${name}, ${state}: contorno ${edge.toFixed(2)}`);
    };
    await check('parado');
    await target.hover({ force: true });
    await check('mouse em cima');
    await page.mouse.down();
    await check('clicado');
    await page.mouse.up();
  }
  await page.context().close();
});

test('as argolas ficam só no calendário de parede', async () => {
  const page = await open('preview');
  const rings = (selector) => page.locator(selector).evaluate((element) => getComputedStyle(element, '::before').content);
  assert.equal(await rings('.wall'), '""');
  assert.equal(await rings('.calendar'), 'none');
  await page.context().close();
});

test('o ano passa sozinho uma vez, quando o calendário chega à tela', async () => {
  const page = await open('preview');
  await page.locator('.wall').evaluate((wall) => wall.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.locator('[data-year][aria-busy=true]').waitFor();
  await page.locator('[data-year][aria-busy=false]').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('.sheet__month').textContent(), 'Dezembro');
  await page.context().close();
});

test('no celular, os dias da sequência se preenchem com o calendário na tela', async () => {
  const page = await open('preview', { width: 390, height: 844 });
  const filled = () => page.locator('.calendar [data-day]:not(.is-off)').count();
  await scrollTo(page, '[data-step=streak] .calendar', 0.75);
  assert.ok((await filled()) <= 2);
  await scrollTo(page, '[data-step=streak] .calendar', 0.28);
  assert.equal(await filled(), await page.locator('.calendar [data-day]').count());
  await page.context().close();
});

test('nas partes roxas, a tela do telefone é clara e se destaca do fundo', async () => {
  const page = await open('preview');
  const screens = await page.locator('.journey .phone:not(.phone--story)').evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor));
  assert.ok(screens.length >= 10);
  assert.deepEqual([...new Set(screens)], ['rgb(245, 241, 252)']);
  await page.context().close();
});

test('no computador, a linha do topo fica toda dentro da faixa clara', async () => {
  const page = await open('preview');
  await scrollTo(page, '[data-step=timer] .step__text', 0.4);
  const bottom = await page.locator('.site-header').evaluate((header) => header.getBoundingClientRect().bottom);
  const parts = await page.locator('.reading-line, .stop, .seal').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().bottom));
  assert.ok(parts.every((part) => part <= bottom), `${Math.max(...parts)} > ${bottom}`);
  await page.context().close();
});
