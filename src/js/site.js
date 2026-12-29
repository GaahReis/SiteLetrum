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
const paint = () => {
  const seconds = Math.floor((elapsed + (ticking ? Date.now() - startedAt : 0)) / 1000);
  const two = (value) => String(value).padStart(2, '0');
  clock.textContent = `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;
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

// Reading together: the comment waits for the end of the chapter.
const finishButton = $('[data-finish]');
const setFinished = (finished) => {
  $('[data-hidden]').hidden = finished;
  $('[data-comment]').hidden = !finished;
  $('[data-path]').classList.toggle('is-finished', finished);
  $('[data-chapter]').textContent = `terminou o capítulo\u00a0${finished ? 8 : 7}`;
  finishButton.textContent = finished ? 'Voltar ao capítulo 7' : 'Terminei o capítulo 8';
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
