// Small enhancements. Without this file the page keeps every text and link.
const $ = (selector) => document.querySelector(selector);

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

// Habit: the minutes of the day fill the shelf of the year.
const slider = $('[data-slider]');
const spines = $('[data-spines]');
const MINUTES_PER_PAGE = 2;
const PAGES_PER_BOOK = 240;
const booksIn = (minutes) => Math.round((minutes * 365) / MINUTES_PER_PAGE / PAGES_PER_BOOK);
while (spines.children.length < booksIn(Number(slider.max))) spines.append(document.createElement('i'));
const setHabit = () => {
  const books = booksIn(slider.value);
  $('[data-minutes]').textContent = `${slider.value}\u00a0minutos`;
  $('[data-books]').textContent = `${books}\u00a0livros`;
  slider.setAttribute('aria-valuetext', `${slider.value} minutos por dia, cerca de ${books} livros em um ano`);
  [...spines.children].forEach((spine, index) => spine.classList.toggle('is-off', index >= books));
};
setHabit();
slider.addEventListener('input', setHabit);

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

// Review: the stars chosen here are the ones in the image.
$('[data-rating]').addEventListener('change', (event) => {
  const rating = Number(event.target.value);
  const stars = $('[data-stars]');
  stars.setAttribute('aria-label', `${rating} de 5 estrelas`);
  [...stars.children].forEach((star, index) => star.classList.toggle('is-off', index >= rating));
});

// Reading together: the comment waits for the end of the chapter.
const finishButton = $('[data-finish]');
const setFinished = (finished) => {
  $('[data-hidden]').hidden = finished;
  $('[data-comment]').hidden = !finished;
  $('[data-path]').classList.toggle('is-finished', finished);
  $('[data-chapter]').textContent = `terminou o capítulo\u00a0${finished ? 34 : 33}`;
  finishButton.textContent = finished ? 'Voltar ao capítulo 33' : 'Terminei o capítulo 34';
};
finishButton.hidden = false;
setFinished(false);
finishButton.addEventListener('click', () => setFinished($('[data-comment]').hidden));

// Store action in the header, only after the one in the opening leaves by the top.
const heroStore = $('[data-hero-store]');
if (heroStore) {
  new IntersectionObserver(([entry]) => {
    const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    $('.header-store').classList.toggle('is-visible', passed);
  }).observe(heroStore);
}
