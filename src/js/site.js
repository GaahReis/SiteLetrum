// Small enhancements. Without this file the page keeps every text and link.
const $ = (selector) => document.querySelector(selector);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Menu on narrow screens.
const menuButton = $('.menu-button');
const menu = $('.menu');
const setMenu = (open) => {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
};
menuButton.hidden = false;
menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menuButton.focus();
});

// Reading modes: the options show one example at a time.
for (const group of document.querySelectorAll('[data-switch]')) {
  const panels = group.querySelector('[data-panels]');
  const show = (name) => {
    for (const panel of panels.children) panel.classList.toggle('is-active', panel.dataset.panel === name);
  };
  show(group.querySelector('input:checked').value);
  panels.setAttribute('aria-live', 'polite');
  group.addEventListener('change', (event) => show(event.target.value));
}

// The clock of the example runs for real.
const timerButton = $('[data-timer]');
const clock = $('[data-clock]');
let elapsed = 0;
let startedAt = 0;
let ticking = 0;
const GOAL = 25 * 60;
const asClock = (seconds) => [seconds / 60, seconds % 60].map((value) => String(Math.floor(value)).padStart(2, '0')).join(':');
const paint = () => {
  const seconds = Math.floor((elapsed + (ticking ? Date.now() - startedAt : 0)) / 1000);
  const left = Math.max(0, GOAL - seconds);
  clock.textContent = asClock(seconds);
  $('[data-goal]').textContent = left ? `Meta de 25\u00a0min · Tempo restante\u00a0${asClock(left)}` : 'Meta atingida';
  $('[data-ring]').style.strokeDasharray = `${Math.max(0.01, 100 - (left / GOAL) * 100)} 200`;
};
timerButton.hidden = false;
timerButton.addEventListener('click', () => {
  if (ticking) {
    clearInterval(ticking);
    elapsed += Date.now() - startedAt;
    ticking = 0;
  } else {
    startedAt = Date.now();
    ticking = setInterval(paint, 250);
  }
  paint();
  timerButton.classList.toggle('is-running', Boolean(ticking));
  timerButton.querySelector('span').textContent = ticking ? 'Pausar' : 'Retomar';
});

// Session tools: one opens over the clock, and the same button closes it.
const tools = document.querySelectorAll('[data-tool]');
const setTool = (name) => {
  for (const tool of tools) tool.setAttribute('aria-expanded', String(tool.dataset.tool === name));
  for (const panel of document.querySelectorAll('[data-tool-panel]')) panel.hidden = panel.dataset.toolPanel !== name;
  $('[data-session]').hidden = Boolean(name);
};
for (const tool of tools) {
  tool.addEventListener('click', () => setTool(tool.getAttribute('aria-expanded') === 'true' ? '' : tool.dataset.tool));
}

// Streak: today counts as soon as the reading is recorded.
const recordButton = $('[data-record]');
const today = $('[data-today]');
recordButton.hidden = false;
recordButton.addEventListener('click', () => {
  const read = today.classList.toggle('day--read');
  today.classList.toggle('day--today', !read);
  today.querySelector('.visually-hidden').textContent = `Domingo, hoje, ${read ? 'leitura registrada' : 'sem registro'}`;
  $('[data-streak]').textContent = read ? '15' : '14';
  recordButton.textContent = read ? 'Desfazer' : 'Registrar leitura de hoje';
});

// Spoiler: hidden until the reader asks for it.
const spoilerText = $('[data-spoiler-text]');
const spoilerButton = $('[data-spoiler]');
const setSpoiler = (visible) => {
  spoilerText.hidden = !visible;
  spoilerButton.hidden = visible;
  $('[data-spoiler-hidden]').hidden = visible;
};
setSpoiler(false);
spoilerButton.addEventListener('click', () => {
  setSpoiler(true);
  spoilerText.focus();
});

// Goals: each slot is a minute of the day or a book of the year.
const MINUTES_READ = { 5: 4, 15: 12, 30: 23 };
const setDayGoal = (value) => {
  const read = MINUTES_READ[value];
  $('[data-minutes]').replaceChildren(...Array.from({ length: value }, (_, index) => {
    const slot = document.createElement('li');
    slot.classList.toggle('is-read', index < read);
    return slot;
  }));
  $('[data-goal-day] b').textContent = `${read} de ${value}`;
};
const setYearGoal = (value) => {
  const total = parseInt(value, 10);
  const bookcase = $('[data-case]');
  while (bookcase.children.length < total) bookcase.append(document.createElement('li'));
  while (bookcase.children.length > total) bookcase.lastChild.remove();
  bookcase.className = `case case--${total}`;
  $('[data-goal-year] b').textContent = `4 de ${total}`;
};
$('[data-goals]').addEventListener('change', ({ target }) => {
  (target.name === 'goal-day' ? setDayGoal : setYearGoal)(target.value);
});

// Reading together: the comment waits for the end of the chapter.
const finishButton = $('[data-finish]');
const setFinished = (finished) => {
  $('[data-hidden]').hidden = finished;
  $('[data-comment]').hidden = !finished;
  $('[data-path]').classList.toggle('is-finished', finished);
  $('[data-chapter]').textContent = `terminou o capítulo\u00a0${finished ? 5 : 4}`;
  finishButton.textContent = finished ? 'Voltar ao capítulo 4' : 'Terminei o capítulo 5';
};
finishButton.hidden = false;
setFinished(false);
finishButton.addEventListener('click', () => setFinished($('[data-comment]').hidden));

// Rating: the second tap on the chosen star takes half of it away, and the third gives it back.
const starsLabel = (value) => `${String(value).replace('.', ',')} de 5 estrelas`;
const setRating = (rating, value) => {
  const inputs = [...rating.querySelectorAll('input')];
  rating.dataset.rating = value || '';
  inputs.forEach((input, index) => {
    const star = index + 1;
    const half = value === star - 0.5;
    input.checked = star === Math.ceil(value);
    input.parentElement.querySelector('use').setAttribute('href', half ? '#i-star-half' : '#i-star');
    input.parentElement.querySelector('.visually-hidden').textContent = starsLabel(half ? value : star);
  });
  rating.querySelector('[data-rating-value]').textContent = value ? starsLabel(value) : '';
  // One star is the lowest rating, so it has no half.
  rating.querySelector('[data-rating-hint]').hidden = value < 2 || !Number.isInteger(value);
};
for (const rating of document.querySelectorAll('[data-rating]')) {
  setRating(rating, Number(rating.dataset.rating));
  const choose = (star) => setRating(rating, Number(rating.dataset.rating) === star && star > 1 ? star - 0.5 : star);
  rating.addEventListener('click', ({ target }) => {
    if (target.matches('input')) choose(Number(target.value));
  });
  // The browser ignores Space on a chosen radio, so the half star needs its own answer.
  for (const type of ['keydown', 'keyup']) {
    rating.addEventListener(type, (event) => {
      if (event.key !== ' ' || !event.target.checked) return;
      event.preventDefault();
      if (type === 'keydown' && !event.repeat) choose(Number(event.target.value));
    });
  }
}

// Library: the chosen book changes status, and the shelf follows it.
const library = $('[data-library]');
const shelfBooks = [...library.querySelectorAll('.shelf li')];
const ORDINALS = ['Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta', 'Sétima', 'Oitava', 'Nona', 'Décima'];
let picked;
// A book being read again stays among the finished ones, as in the app.
const isOnShelf = ({ dataset }, filter) => dataset.status === filter
  || (filter === 'finished' && 'rereading' in dataset)
  || (filter === 'favorites' && 'favorite' in dataset);
const paintBook = () => {
  const { status, times, note } = picked.dataset;
  const count = Number(times);
  const rereading = 'rereading' in picked.dataset;
  const ordinal = ORDINALS[count - 1];
  for (const item of shelfBooks) item.querySelector('button').setAttribute('aria-pressed', String(item === picked));
  picked.querySelector('[data-book-note]').textContent = rereading ? 'Relendo agora' : note;
  $('[data-manage-title]').textContent = picked.querySelector('.shelf__title').textContent;
  let reading = '';
  if (rereading) reading = ordinal ? `${ordinal} leitura deste livro` : `Leitura número ${count + 1} deste livro`;
  else if (count) reading = `Lido ${count} ${count > 1 ? 'vezes' : 'vez'}`;
  $('[data-manage-count]').textContent = reading;
  library.querySelector(`[name="status"][value="${status}"]`).checked = true;
  $('[data-manage-actions]').hidden = status !== 'finished';
};
const showShelf = (filter, keep) => {
  const shown = shelfBooks.filter((item) => isOnShelf(item, filter));
  for (const item of shelfBooks) item.hidden = !shown.includes(item);
  const option = library.querySelector(`[name="shelf"][value="${filter}"]`);
  option.checked = true;
  $('[data-shelf-empty]').hidden = shown.length > 0;
  $('[data-shelf-empty]').textContent = `Nenhum livro em “${option.nextElementSibling.textContent}”`;
  $('[data-manage]').hidden = !shown.length;
  if (!shown.length) return;
  picked = shown.includes(keep) ? keep : shown[0];
  paintBook();
};
const setStatus = (status, rereading = false) => {
  const data = picked.dataset;
  if (status === 'finished' && data.status !== 'finished') {
    data.times = Number(data.times) + 1;
    data.note = 'Concluído hoje';
  } else if (status !== data.status) {
    data.note = status === 'reading' ? 'Lendo agora' : '';
  }
  data.status = status;
  if (rereading) data.rereading = '';
  else delete data.rereading;
  showShelf(status, picked);
  picked.scrollIntoView({ block: 'nearest' });
};
for (const item of shelfBooks) {
  const note = item.querySelector('[data-book-note]').textContent;
  item.dataset.note = ['Quero ler', 'Concluído'].includes(note) ? '' : note;
  item.querySelector('[data-book-note]').textContent = item.dataset.note;
  item.querySelector('button').disabled = false;
  item.querySelector('button').addEventListener('click', () => {
    picked = item;
    paintBook();
    $('[data-manage]').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  });
}
library.addEventListener('change', ({ target }) => {
  if (target.name === 'shelf') showShelf(target.value);
  else setStatus(target.value);
});
$('[data-reread]').addEventListener('click', () => {
  setStatus('reading', true);
  // The button leaves with the new status, so the focus moves to the option it chose.
  library.querySelector('[name="status"]:checked').focus({ preventScroll: true });
});
$('[data-prior]').addEventListener('click', () => {
  picked.dataset.times = Number(picked.dataset.times) + 1;
  paintBook();
});
showShelf('finished');

// Closing shelf: a spine opens the book, a sentence becomes a note, and the note leads to the rating.
const reader = $('[data-reader]');
const spines = document.querySelectorAll('[data-open]');
const books = document.querySelectorAll('[data-book]');
const commentField = $('[data-comment-field]');
let book;
const setStep = (name, focus = true) => {
  for (const step of document.querySelectorAll('[data-step]')) step.hidden = step.dataset.step !== name;
  if (focus) $(`[data-step="${name}"] h4`)?.focus({ preventScroll: true });
};
const setMarker = () => {
  reader.className = `reader marked--${$('[name="marker"]:checked').value}`;
};
const setQuote = () => {
  const phrase = book.querySelector(':checked + span').textContent;
  for (const quote of document.querySelectorAll('[data-quote]')) quote.textContent = phrase;
  setStep('note', false);
  // On narrow screens the phone is under the book.
  const phone = reader.querySelector('.phone');
  if (phone.getBoundingClientRect().top > innerHeight * 0.6) phone.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
};
const openBook = (slug) => {
  for (const item of books) item.hidden = item.dataset.book !== slug;
  for (const spine of spines) spine.setAttribute('aria-expanded', String(spine.dataset.open === slug));
  book = $(`[data-book="${slug}"]`);
  book.style.setProperty('--cloth', book.dataset.cloth);
  for (const cover of document.querySelectorAll('[data-app-cover]')) cover.hidden = cover.dataset.appCover !== slug;
  $('[data-app-title]').textContent = book.dataset.title;
  $('[data-rate-title]').textContent = book.dataset.title;
  $('[data-app-chapter]').textContent = book.dataset.chapter;
  for (const input of reader.querySelectorAll('.phrases input')) input.checked = false;
  setRating(reader.querySelector('[data-rating]'), 0);
  commentField.value = '';
  $('[data-rate-error]').textContent = '';
  $('[data-reader-stores]').hidden = true;
  setMarker();
  setStep('read', false);
  reader.hidden = false;
  book.querySelector('h3').focus({ preventScroll: true });
  reader.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
};
for (const spine of spines) {
  spine.disabled = false;
  spine.addEventListener('click', () => openBook(spine.dataset.open));
}
reader.addEventListener('change', ({ target }) => {
  if (target.name.startsWith('phrase-')) setQuote();
  if (target.name === 'marker') setMarker();
  if (target.name === 'book-rating') $('[data-rate-error]').textContent = '';
});
$('[data-annotate]').addEventListener('click', () => {
  book.querySelector('input').checked = true;
  setQuote();
  setStep('note');
});
$('[data-save-note]').addEventListener('click', () => {
  const comment = commentField.value.trim();
  for (const text of document.querySelectorAll('[data-saved-comment]')) {
    text.textContent = comment;
    text.hidden = !comment;
  }
  setStep('saved');
});
$('[data-rate]').addEventListener('click', () => setStep('rate'));
$('[data-save-rating]').addEventListener('click', () => {
  const stars = Number(reader.querySelector('[data-rating]').dataset.rating);
  if (!stars) {
    $('[data-rate-error]').textContent = 'Escolha de 1 a 5 estrelas para salvar a avaliação.';
    return;
  }
  $('[data-stars]').innerHTML = [1, 2, 3, 4, 5].map((star) => `<svg class="icon${star < stars + 1 ? ' is-on' : ''}"><use href="#i-star${star === stars + 0.5 ? '-half' : ''}"/></svg>`).join('');
  $('[data-rated]').textContent = `Nota até aqui: ${starsLabel(stars)}`;
  $('[data-reader-stores]').hidden = false;
  setStep('rated');
});
$('[data-close-book]').addEventListener('click', () => {
  const spine = $('[data-open][aria-expanded="true"]');
  spine.setAttribute('aria-expanded', 'false');
  reader.hidden = true;
  spine.focus({ preventScroll: true });
  $('.closing').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
});

// Store action in the header, only after the one in the opening leaves by the top.
new IntersectionObserver(([entry]) => {
  const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  $('.header-store').classList.toggle('is-visible', passed);
}).observe($('.hero .stores'));
