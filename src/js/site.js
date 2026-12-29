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

// Reading modes and shelf: the options show one example at a time.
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

// Goals: each reading of the day is an arc of the ring, each slot of the bookcase is a book.
const READINGS = { 5: [2, 1, 1], 15: [4, 3, 5], 30: [10, 5, 8] };
const setDayGoal = (value) => {
  const arcs = [...$('[data-goal-ring]').children].slice(1);
  const items = $('[data-readings]').children;
  let start = 0;
  READINGS[value].forEach((minutes, index) => {
    // The 2 points left out of each arc keep the readings apart.
    arcs[index].setAttribute('stroke-dasharray', `${(minutes / value) * 100 - 2} 100`);
    arcs[index].setAttribute('stroke-dashoffset', `${(-start / value) * 100}`);
    items[index].querySelector('b').textContent = `${minutes} min`;
    start += minutes;
  });
  $('[data-goal-day] b').textContent = start;
  $('[data-goal-day]').lastChild.textContent = ` de ${value} min hoje`;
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

// Store action in the header, only after the one in the opening leaves by the top.
const headerStore = $('.header-store');
if (headerStore) {
  new IntersectionObserver(([entry]) => {
    const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    headerStore.classList.toggle('is-visible', passed);
  }).observe($('.hero .actions'));
}
