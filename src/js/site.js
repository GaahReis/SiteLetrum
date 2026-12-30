// The page is a demonstration that remembers the visitor's choices while it is open.
// Nothing here is saved or sent. Without this file every text and link stays available.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Events of the demonstration (docs/eventos.md). They stay in the page: no service listens to them.
const seen = new Set();
const emit = (name, detail = {}, once = false) => {
  if (once && seen.has(name)) return;
  seen.add(name);
  document.dispatchEvent(new CustomEvent('letrum:demo', { detail: { name, ...detail } }));
};

// What each book brings to the scenes. The excerpts are in the page itself.
const BOOKS = {
  'dom-quixote': {
    title: 'Dom Quixote', author: 'Miguel de Cervantes', page: 23, total: 960,
    word: 'fidalgo', meaning: 'Homem da pequena nobreza, muitas vezes sem dinheiro.',
    lang: 'es', language: 'espanhol para português', original: 'El que lee mucho y anda mucho, ve mucho y sabe mucho.', translation: 'Quem lê muito e anda muito vê muito e sabe muito.',
    review: 'Ri dele no começo. No fim, já estava torcendo por ele.',
  },
  'moby-dick': {
    title: 'Moby Dick', author: 'Herman Melville', page: 21, total: 640,
    word: 'arpão', meaning: 'Lança presa a uma corda, usada na caça de baleias.',
    original: 'It is not down in any map; true places never are.', translation: 'Não está em mapa nenhum. Os lugares de verdade nunca estão.',
    review: 'Entrei pela baleia e fiquei pelo mar.',
  },
  dracula: {
    title: 'Drácula', author: 'Bram Stoker', page: 32, total: 420,
    word: 'aldrava', meaning: 'Peça de metal presa à porta, usada para bater.',
    original: 'Listen to them, the children of the night. What music they make!', translation: 'Escute só: os filhos da noite. Que música eles fazem!',
    review: 'Li de luz acesa e dormi com a janela fechada.',
  },
  'orgulho-e-preconceito': {
    title: 'Orgulho e preconceito', author: 'Jane Austen', page: 11, total: 424,
    word: 'dote', meaning: 'Bens que a família da noiva entregava no casamento.',
    original: 'I could easily forgive his pride, if he had not mortified mine.', translation: 'Eu perdoaria fácil o orgulho dele, se ele não tivesse ferido o meu.',
    review: 'Passei metade do livro com raiva do Darcy. A outra metade, não.',
  },
  frankenstein: {
    title: 'Frankenstein', author: 'Mary Shelley', page: 47, total: 240,
    word: 'lúgubre', meaning: 'Triste e sombrio, a ponto de dar medo.',
    original: 'Beware, for I am fearless and therefore powerful.', translation: 'Cuidado: não tenho medo de nada, e por isso sou poderoso.',
    review: 'Comecei com medo da criatura e terminei com pena dela.',
  },
  alice: {
    title: 'Alice no País das Maravilhas', author: 'Lewis Carroll', page: 13, total: 176,
    word: 'toca', meaning: 'Buraco onde vivem animais como coelhos e raposas.',
    original: 'It’s no use going back to yesterday, because I was a different person then.', translation: 'Não adianta voltar a ontem, porque ontem eu era outra pessoa.',
    review: 'Não entendi tudo e adorei mesmo assim.',
  },
};
// The shelf has one book that is not part of the story.
const SHELF_BOOKS = { ...BOOKS, 'um-estudo-em-vermelho': { title: 'Um estudo em vermelho', author: 'Arthur Conan Doyle', total: 180 } };
const LOW_REVIEW = 'Não me pegou desta vez. Talvez eu volte a ele um dia.';
const READ_BEFORE = ['dracula', 'alice', 'orgulho-e-preconceito', 'frankenstein'];
const MODES = { time: 'Tempo', pomodoro: 'Pomodoro', pages: 'Páginas', free: 'Livre', alarm: 'Despertador' };
const SOUNDS = { fireplace: 'Lareira', rain: 'Chuva', nature: 'Natureza', lofi: 'Lo-fi', jazz: 'Jazz', piano: 'Piano' };
const MARKERS = { pink: 'Rosa', lilac: 'Lilás', blue: 'Azul', green: 'Verde' };

// One state for every scene.
const state = {
  book: 'frankenstein', minutes: 20, mode: 'time', yearGoal: 12, sound: 'rain', tool: 'dictionary',
  phrase: 0, marker: 'lilac', comment: '', stars: 4.5, reactions: ['Chorei', 'Obra-prima'], share: 'session', ground: 'cream', trophy: 'first-week',
};
const initial = structuredClone(state);
// Covers use the version the build gave to this script.
const version = new URL(document.currentScript.src).search;
const coverOf = (slug, size = '') => `images/cover-${slug}${size}.webp${version}`;
const asClock = (seconds) => [seconds / 60, seconds % 60].map((value) => String(Math.floor(value)).padStart(2, '0')).join(':');
const pagesRead = () => Math.max(3, Math.round(state.minutes * 0.8));
const alarmAt = () => {
  const total = 21 * 60 + 40 + state.minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
const modeOf = {
  time: () => [state.minutes, 'min', 'Acompanhe quanto falta.', `Ler por ${state.minutes} min`],
  pomodoro: () => [25, 'min', '25 min de leitura e 5 min de pausa', 'Iniciar Pomodoro'],
  pages: () => [pagesRead(), 'páginas', `Até a página ${BOOKS[state.book].page + pagesRead()}`, `Ler ${pagesRead()} páginas`],
  free: () => ['00:00', '', 'Leia sem meta e marque a página no fim.', 'Iniciar leitura'],
  alarm: () => [alarmAt(), '', `Hoje às ${alarmAt()}`, `Ler até ${alarmAt()}`],
};

const bound = $$('[data-b]');
const covers = $$('[data-cover]');
const readCovers = $$('[data-read-cover]');
// The books that wait on the shelf start with a small cover. The full ones come after the page is ready.
addEventListener('load', () => {
  for (const face of $$('.book__face')) face.src = face.src.replace('-small', '');
}, { once: true });
const write = (node, text) => {
  if (node.textContent !== String(text)) node.textContent = text;
};
const paint = () => {
  const book = BOOKS[state.book];
  const read = pagesRead();
  const now = book.page + read;
  const [modeValue, modeUnit, modeNote, modeStart] = modeOf[state.mode]();
  const values = {
    ...book, minutes: state.minutes, hours: Math.round((state.minutes * 365) / 60), pagesRead: read, pageNow: now,
    percent: Math.round((now / book.total) * 100), language: book.language ?? 'inglês para português',
    modeName: MODES[state.mode], modeValue, modeUnit, modeNote, modeStart, toolClock: asClock(state.minutes * 24),
    review: state.stars && state.stars < 3 ? LOW_REVIEW : book.review,
  };
  for (const node of bound) if (node.dataset.b in values) write(node, values[node.dataset.b]);
  $('[data-original]').lang = book.lang ?? 'en';
  for (const image of covers) if (!image.src.endsWith(coverOf(state.book))) image.src = coverOf(state.book);
  const before = READ_BEFORE.filter((slug) => slug !== state.book).slice(0, 3);
  readCovers.forEach((image, index) => { if (!image.src.endsWith(coverOf(before[index], '-small'))) image.src = coverOf(before[index], '-small'); });
  for (const bar of $$('[data-progress-bar]')) bar.style.setProperty('--fill', `${values.percent}%`);
  for (const value of $$('.mode__value')) value.classList.toggle('is-clock', String(modeValue).includes(':'));

  for (const page of $$('[data-page]')) page.hidden = page.dataset.page !== state.book;
  const phrases = $$(`[data-page="${state.book}"] input`);
  phrases[state.phrase].checked = true;
  write($('[data-quote]'), phrases[state.phrase].nextElementSibling.textContent);
  write($('[data-comment]'), state.comment);
  write($('[data-marker-name]'), MARKERS[state.marker]);
  const session = $('[data-journey]');
  for (const name of Object.keys(MARKERS)) session.classList.toggle(`marked--${name}`, name === state.marker);
  for (const panel of $$('[data-tool]')) panel.classList.toggle('is-gone', panel.dataset.tool !== state.tool);
  for (const item of $$('[data-trophy]')) item.classList.toggle('is-gone', item.dataset.trophy !== state.trophy);
  for (const panel of $$('[data-share]')) panel.classList.toggle('is-gone', panel.dataset.share !== state.share);
  $('.phone--story').dataset.ground = state.ground;

  for (const row of $$('[data-stars]')) {
    row.setAttribute('aria-label', `${String(state.stars).replace('.', ',')} de 5 estrelas`);
    $$('.icon', row).forEach((icon, index) => {
      const star = index + 1;
      icon.classList.toggle('is-off', star >= state.stars + 1);
      $('use', icon).setAttribute('href', star === state.stars + 0.5 ? '#i-star-half' : '#i-star');
    });
  }
  const reactions = $$('[name="reaction"]:checked').map((input) => {
    const item = document.createElement('span');
    item.textContent = input.nextElementSibling.textContent.trim();
    return item;
  });
  if (reactions.length > 5) reactions.splice(4, Infinity, `e mais ${reactions.length - 4}`);
  $('[data-reactions]').replaceChildren(...(reactions.length ? reactions : ['Nenhuma reação escolhida']));

  const bookcase = $('[data-case]');
  while (bookcase.children.length < state.yearGoal) bookcase.append(document.createElement('li'));
  while (bookcase.children.length > state.yearGoal) bookcase.lastChild.remove();
  bookcase.className = `case case--${state.yearGoal}`;
  write($('[data-year-goal]'), `3 de ${state.yearGoal} livros no ano`);
  write($('[data-year-goal-done]'), `4 de ${state.yearGoal} livros no ano`);
};
const set = (change) => {
  Object.assign(state, change);
  paint();
  schedule();
};

// The year is a wall calendar. Choosing the minutes turns its pages, from January to December, while the hours add up.
const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const THIS_YEAR = new Date().getFullYear();
const daysIn = (month) => new Date(THIS_YEAR, month + 1, 0).getDate();
const sheetOf = (month) => {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  const name = document.createElement('p');
  name.className = 'sheet__month';
  name.textContent = MONTHS[month];
  const grid = document.createElement('div');
  grid.className = 'sheet__grid';
  for (const letter of 'DSTQQSS') grid.append(Object.assign(document.createElement('b'), { textContent: letter }));
  const total = daysIn(month);
  for (let day = 1; day <= total; day += 1) {
    const weekday = new Date(THIS_YEAR, month, day).getDay();
    const cell = Object.assign(document.createElement('i'), { textContent: day, className: 'is-read' });
    if (day === 1) cell.style.gridColumnStart = weekday + 1;
    cell.classList.toggle('is-first', day === 1 || weekday === 0);
    cell.classList.toggle('is-last', day === total || weekday === 6);
    grid.append(cell);
  }
  sheet.append(name, grid);
  return sheet;
};
const sheets = MONTHS.map((_, month) => sheetOf(month));
const pages = document.createElement('div');
pages.className = 'wall__pages';
pages.append(sheets[11]);
$('[data-calendar]').append(pages);
const yearBox = $('[data-year]');
const yearHours = $('[data-b=hours]', yearBox);
let turning = 0;
const turnYear = async () => {
  turning += 1;
  const mine = turning;
  for (const sheet of sheets) for (const animation of sheet.getAnimations()) animation.cancel();
  if (calm.matches) return;
  yearBox.setAttribute('aria-busy', 'true');
  let days = 0;
  for (let month = 0; month < 12; month += 1) {
    days += daysIn(month);
    write(yearHours, Math.round((state.minutes * days) / 60));
    if (month === 11) break;
    pages.replaceChildren(sheets[month + 1], sheets[month]);
    // The first pages turn slowly, so the month can be read.
    const turn = sheets[month].animate(
      [{ transform: 'rotateX(0)', opacity: 1 }, { transform: 'rotateX(75deg)', opacity: 1, offset: 0.8 }, { transform: 'rotateX(92deg)', opacity: 0 }],
      { duration: 300, delay: month ? 40 : 260, easing: 'ease-in', fill: 'forwards' },
    );
    try { await turn.finished; } catch { return; }
    if (mine !== turning) return;
    sheets[month].remove();
    turn.cancel();
  }
  write(yearHours, Math.round((state.minutes * 365) / 60));
  yearBox.setAttribute('aria-busy', 'false');
};
// The year also passes by itself, once, when the calendar arrives on the screen.
const arrival = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  arrival.disconnect();
  if (!turning) turnYear();
}, { threshold: 0.6 });
arrival.observe(pages);

// The menu shows where the reader is.
const places = $$('.menu li a[href^="#"]').map((link) => [link, $(link.hash)]).filter(([link]) => !['#estante', '#baixar'].includes(link.hash));
const markPlace = (line) => {
  const ended = $('#memoria').getBoundingClientRect().top <= line && $('#biblioteca').getBoundingClientRect().top > line;
  const current = !ended && places.filter(([, place]) => place.getBoundingClientRect().top <= line).at(-1)?.[0];
  for (const [link] of places) {
    if (link === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
};

// Scenes tied to the scroll. Each one is drawn from its progress, so going back undoes it.
const clamp = (value) => Math.min(1, Math.max(0, value));
const minutesList = $('[data-minutes]');
const calendar = $$('[data-calendar] [data-day]');
const scenes = {
  goal(progress) {
    const read = Math.round(progress * 1.06 * state.minutes);
    [...minutesList.children].forEach((slot, index) => slot.classList.toggle('is-read', index < read));
    write($('[data-goal-read]'), Math.min(state.minutes, read));
  },
  'duo-pace': (progress) => {
    for (const node of chapters) write(node, progress > 0.55 ? 7 : 6);
  },
  streak(progress) {
    const shown = Math.min(calendar.length, 1 + Math.floor(progress * calendar.length));
    calendar.forEach((day, index) => day.classList.toggle('is-off', index >= shown));
    const visible = calendar.slice(0, shown);
    const read = visible.filter((day) => day.classList.contains('day--read')).length;
    const last = visible.at(-1).classList;
    const left = last.contains('day--rest') ? 3 - visible.filter((day) => day.classList.contains('day--rest')).length : 3;
    write($('[data-streak-count]'), read);
    write($('[data-streak-count]').nextSibling, read === 1 ? ' dia de leitura' : ' dias seguidos de leitura');
    write($('[data-shield-text]'), { 3: 'Você tem 3 dias de descanso.', 2: 'Restam 2 dias de descanso.', 1: 'Resta 1 dia de descanso.' }[left]);
    [...$('[data-meter]').children].forEach((part, index) => part.classList.toggle('is-on', index < left));
  },
  timer(progress) {
    simulated = progress * 0.7 * state.minutes * 60;
    paintClock();
  },
};

// The clock follows the scroll until the visitor starts it for real.
const timerButton = $('[data-timer]');
let simulated = 0;
let started = false;
let elapsed = 0;
let startedAt = 0;
let ticking = 0;
const paintClock = () => {
  const seconds = Math.floor(started ? (elapsed + (ticking ? Date.now() - startedAt : 0)) / 1000 : simulated);
  const target = state.mode === 'pomodoro' ? 1500 : state.minutes * 60;
  const left = Math.max(0, target - seconds);
  const timed = state.mode === 'time' || state.mode === 'pomodoro' || state.mode === 'alarm';
  write($('[data-clock]'), asClock(seconds));
  if (state.mode === 'free') write($('[data-goal]'), 'Sem meta');
  else if (state.mode === 'pages') write($('[data-goal]'), `Meta de ${pagesRead()} páginas`);
  else write($('[data-goal]'), left ? `Faltam ${asClock(left)}` : 'Meta atingida');
  $('[data-ring]').style.strokeDasharray = `${timed ? Math.max(0.01, 100 - (left / target) * 100) : 0.01} 200`;
};
timerButton.addEventListener('click', () => {
  if (ticking) {
    clearInterval(ticking);
    elapsed += Date.now() - startedAt;
    ticking = 0;
  } else {
    started = true;
    startedAt = Date.now();
    ticking = setInterval(paintClock, 250);
    emit('session_start', { mode: state.mode, minutes: state.minutes }, true);
  }
  paintClock();
  timerButton.classList.toggle('is-running', Boolean(ticking));
  write($('span', timerButton), ticking ? 'Pausar' : 'Retomar');
});

// Sounds: the file is only fetched after the visitor asks for it, and stops when the page is hidden.
const playButton = $('[data-play]');
const volume = $('[name="volume"]');
let audio;
let playing = false;
const paintSound = () => {
  playButton.setAttribute('aria-pressed', String(playing));
  write($('span', playButton), `${playing ? 'Pausar' : 'Ouvir'} ${SOUNDS[state.sound]}`);
  write($('[data-now]'), playing ? `${SOUNDS[state.sound]}, tocando` : SOUNDS[state.sound]);
};
const stopSound = () => {
  audio?.pause();
  playing = false;
  paintSound();
};
const playSound = async () => {
  const source = `sounds/${state.sound}.mp3`;
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
  }
  if (!audio.src.endsWith(source)) audio.src = source;
  audio.volume = Number(volume.value) / 100;
  playing = true;
  paintSound();
  write($('[data-sound-error]'), '');
  try {
    await audio.play();
  } catch (error) {
    // Changing or pausing the sound before it loads is not a failure.
    if (error.name === 'AbortError') return;
    stopSound();
    write($('[data-sound-error]'), 'Não foi possível tocar o som. Tente de novo.');
  }
};
playButton.addEventListener('click', () => {
  if (playing) stopSound();
  else playSound();
  emit('sound', { sound: state.sound, playing }, false);
});
volume.addEventListener('input', () => { if (audio) audio.volume = Number(volume.value) / 100; });
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stopSound(); });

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
  if (rating.dataset.ready) set({ stars: value });
  // One star is the lowest rating, so it has no half.
  rating.querySelector('[data-rating-hint]').hidden = value < 2 || !Number.isInteger(value);
};
for (const rating of document.querySelectorAll('[data-rating]')) {
  setRating(rating, Number(rating.dataset.rating));
  rating.dataset.ready = 'true';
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

// The choices.
document.addEventListener('input', ({ target }) => {
  if (target.matches('[data-comment-field]')) set({ comment: target.value.trim() });
});
document.addEventListener('change', ({ target }) => {
  const { name, value } = target;
  if (name === 'book') {
    set({ book: value, phrase: 0 });
    resetLibrary();
    emit('book_select', { book: value });
  }
  if (name === 'minutes') {
    set({ minutes: Number(value) });
    turnYear();
    emit('time_select', { minutes: state.minutes });
  }
  if (name === 'goal-year') set({ yearGoal: Number(value) });
  if (name === 'mode') {
    set({ mode: value });
    emit('mode_select', { mode: value });
  }
  if (name === 'sound') {
    set({ sound: value });
    if (playing) playSound();
    else paintSound();
    emit('sound', { sound: value, playing });
  }
  if (name === 'tool') set({ tool: value });
  if (name?.startsWith('phrase-')) {
    set({ phrase: Number(value) });
    // Only the fact, never what was chosen or written.
    emit('note_create', {}, true);
  }
  if (name === 'marker') set({ marker: value });
  if (name === 'reaction') set({ reactions: $$('[name="reaction"]:checked').map((input) => input.value) });
  if (name === 'trophy') set({ trophy: value });
  if (name === 'share' || name === 'story') {
    set(name === 'share' ? { share: value } : { ground: value });
    emit('share_preview', { [name]: value });
  }
});
document.addEventListener('click', ({ target }) => {
  const store = target.closest('a.store');
  if (store) emit('store_click', { store: store.textContent.includes('Google') ? 'google_play' : 'app_store' });
  const soon = target.closest('[data-soon]');
  if (!soon) return;
  const name = soon.dataset.soon;
  for (const note of $$('.soon')) note.textContent = '';
  $('.soon', soon.parentElement).textContent = `O Letrum ainda não está na ${name}. Chega em breve.`;
  emit('store_interest', { store: name === 'Google Play' ? 'google_play' : 'app_store' });
});

// Library: a filter shows the books with that status.
const library = $('[data-library]');
const shelfBooks = [...library.querySelectorAll('.shelf li')];
const showShelf = (filter) => {
  for (const item of shelfBooks) item.hidden = filter === 'favorites' ? !('favorite' in item.dataset) : item.dataset.status !== filter;
  const option = library.querySelector(`[name="shelf"][value="${filter}"]`);
  option.checked = true;
  const empty = $('[data-shelf-empty]');
  empty.hidden = shelfBooks.some((item) => !item.hidden);
  empty.textContent = `Nenhum livro em “${option.nextElementSibling.textContent}”`;
};
library.addEventListener('change', ({ target }) => showShelf(target.value));

// A book opens a sheet, as in the app: status and format. Saving moves it to the filter of its new status.
const sheet = $('[data-book-sheet]');
let opened;
$('[data-library-hint]').textContent = 'Toque em um livro para mudar o status.';
const paintBook = (item) => {
  const { status, savedStatus, savedNote = '', format } = item.dataset;
  const note = status === savedStatus ? savedNote : status === 'finished' ? 'Concluído hoje' : '';
  $('[data-book-note]', item).textContent = format === 'audiobook' && note.startsWith('Página') ? '' : note;
};
for (const item of shelfBooks) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'shelf__open';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', `${$('.shelf__title', item).textContent}: mudar status`);
  item.append(button);
  item.dataset.format = 'physical';
  button.addEventListener('click', () => {
    opened = item;
    const { slug, status, format } = item.dataset;
    const book = SHELF_BOOKS[slug];
    const image = $('img', item);
    $('[data-sheet-cover]').src = image.getAttribute('src');
    $('[data-sheet-title]').textContent = book.title;
    $('[data-sheet-author]').textContent = book.author;
    $('[data-sheet-pages]').textContent = `${book.total} páginas`;
    $(`[name="status"][value="${status}"]`, sheet).checked = true;
    $(`[name="format"][value="${format}"]`, sheet).checked = true;
    sheet.showModal();
    $('[name="status"]:checked', sheet).focus();
  });
}
// Esc, the close button and a click outside leave everything as it was.
sheet.addEventListener('click', ({ target }) => { if (target === sheet) sheet.close(); });
$('form', sheet).addEventListener('submit', ({ submitter }) => {
  if (submitter.value !== 'save') return;
  const status = $('[name="status"]:checked', sheet).value;
  const moved = status !== opened.dataset.status;
  opened.dataset.status = status;
  opened.dataset.format = $('[name="format"]:checked', sheet).value;
  paintBook(opened);
  if (moved) showShelf(status);
  emit('book_status', { status });
});
sheet.addEventListener('close', () => $('.shelf__open', opened).focus());

// The library agrees with the story: the chosen book is the one just finished.
const resetLibrary = () => {
  const finished = new Set([state.book, ...READ_BEFORE.filter((slug) => slug !== state.book).slice(0, 3)]);
  for (const item of shelfBooks) {
    const { slug } = item.dataset;
    const done = finished.has(slug);
    item.dataset.status = done ? 'finished' : { 'moby-dick': 'paused', 'um-estudo-em-vermelho': 'reading' }[slug] ?? 'want';
    let note = '';
    if (slug === state.book) note = 'Concluído hoje';
    else if (slug === 'dracula' && done) note = 'Lido 2 vezes';
    else if (slug === 'orgulho-e-preconceito') note = 'Emprestado para Lia';
    else if (slug === 'moby-dick') note = 'Página 112 de 640';
    else if (slug === 'um-estudo-em-vermelho') note = 'Página 27 de 180 · 15%';
    Object.assign(item.dataset, { savedStatus: item.dataset.status, savedNote: note, format: 'physical' });
    paintBook(item);
  }
  showShelf('finished');
};

// Store action in the header, only after the one in the opening leaves by the top.
new IntersectionObserver(([entry]) => {
  const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  $('.header-store').classList.toggle('is-visible', passed);
}).observe($('.hero .stores'));

// The footer has its own Instagram button, so the one in the header leaves when the footer arrives.
const instagram = $('.header-instagram');
if (instagram) new IntersectionObserver(([entry]) => {
  instagram.classList.toggle('is-hidden', entry.isIntersecting);
}).observe($('.site-footer'));

// The scroll engine: one passive listener, one frame, and work only for the scenes near the screen.
const steps = $$('.step').map((step) => ({
  step, text: $('.step__text', step), stage: $('.step__stage', step), pair: $('.pair', step), calendar: $('.calendar', step),
  story: step.closest('.story'), draw: scenes[step.dataset.step], timed: $$('[data-at], [data-until]', step), progress: -1,
}));
const wide = matchMedia('(min-width: 900px) and (min-height: 560px)');
const wideDuo = matchMedia('(min-width: 1100px) and (min-height: 560px)');
const journey = $('[data-journey]');
// The reading session and Ler junto are purple. The other scenes are on the book page.
const PURPLE = ['timer', 'tools', 'note', 'done', 'duo-invite', 'duo-pace', 'duo-reveal'];
$('.story--deep').classList.remove('story--deep');
const setLight = (step) => {
  const light = PURPLE.includes(step) ? 'purple' : 'paper';
  if (journey.dataset.light === light) return;
  journey.dataset.light = light;
  journey.classList.toggle('is-night', light === 'purple');
};
const seal = $('[data-seal]');
const readingLine = $('.reading-line');
const stops = $$('.stop').map((stop) => [stop, $(stop.hash)]);
const chapters = $$('[data-chapter]');
const DONE = { done: 'session_complete', 'duo-reveal': 'coreading_view', share: 'experience_complete' };
const revealed = $('#duo-revela');
const active = new Map();
const activate = (item) => {
  const last = active.get(item.story);
  if (last === item) return;
  last?.step.classList.remove('is-on');
  item.step.classList.add('is-on');
  active.set(item.story, item);
};
const drawStep = (item, progress) => {
  if (item.progress === progress) return;
  item.progress = progress;
  item.step.style.setProperty('--p', progress.toFixed(3));
  item.draw?.(progress);
  for (const node of item.timed) {
    if (node.dataset.at) node.classList.toggle('is-shown', progress >= Number(node.dataset.at));
    else node.classList.toggle('is-gone', progress >= Number(node.dataset.until));
  }
};
let frame = 0;
let redraw = false;
const update = () => {
  frame = 0;
  const height = innerHeight;
  const root = document.documentElement;
  readingLine.style.setProperty('--read', clamp(scrollY / Math.max(1, root.scrollHeight - height)).toFixed(4));
  const measures = steps.map((item) => {
    const sticky = item.pair ? wideDuo.matches : wide.matches;
    return { item, sticky, box: (sticky ? item.text : item.pair ?? item.stage).getBoundingClientRect() };
  });
  const nearest = new Map();
  for (const { item, sticky, box } of measures) {
    if (sticky) {
      const distance = Math.abs(box.top + box.height / 2 - height / 2);
      const best = nearest.get(item.story);
      if (!best || distance < best.distance) nearest.set(item.story, { item, distance });
    }
    if (!redraw && (box.top > height * 1.5 || box.bottom < -height * 0.5) && item.progress >= 0) continue;
    // On a narrow screen the days are filled while the calendar itself crosses the window.
    const top = !sticky && item.calendar ? item.calendar.getBoundingClientRect().top : box.top;
    const progress = sticky ? clamp((height * 0.62 - box.top) / (height * 0.6)) : clamp((height * (item.pair ? 0.7 : 0.8) - top) / (height * 0.5));
    if (redraw) item.progress = -1;
    drawStep(item, calm.matches ? 1 : progress);
    if (progress > 0.9 && box.top < height && box.bottom > 0) {
      const event = DONE[item.step.dataset.step];
      if (event) emit(event, {}, true);
      emit('demo_start', {}, true);
    }
  }
  for (const { item } of nearest.values()) activate(item);
  // The scene in the middle of the window gives the light, also where the phone is not fixed.
  let scene;
  for (const { item, sticky, box } of measures) {
    const top = item.text.getBoundingClientRect().top;
    const bottom = sticky ? box.bottom : box.bottom + height * 0.08;
    if (top <= height * 0.55) scene = item;
    if (top <= height * 0.55 && bottom >= height * 0.55) break;
  }
  setLight(scene?.step.dataset.step);
  markPlace(height * 0.5);
  // The seal sits where the comment opens.
  const range = Math.max(1, root.scrollHeight - height);
  const targetOf = (place) => place.getBoundingClientRect().top + scrollY - height * 0.4;
  const target = targetOf(revealed);
  const place = clamp(target / range);
  seal.style.setProperty('--at', place.toFixed(4));
  seal.classList.toggle('is-open', scrollY >= target);
  for (const [stop, part] of stops) {
    const at = targetOf(part);
    stop.style.setProperty('--at', clamp(at / range).toFixed(4));
    stop.classList.toggle('is-reached', scrollY >= at);
  }
  redraw = false;
};
function schedule() {
  redraw = true;
  if (!frame) frame = requestAnimationFrame(update);
}
addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
addEventListener('resize', schedule, { passive: true });
const setCalm = () => {
  document.documentElement.classList.toggle('still', calm.matches);
  schedule();
};
calm.addEventListener('change', setCalm);

// Back to the first choices, for another book.
const restart = () => {
  stopSound();
  clearInterval(ticking);
  ticking = 0;
  started = false;
  elapsed = 0;
  timerButton.classList.remove('is-running');
  write($('span', timerButton), 'Iniciar leitura');
  for (const input of $$('main input')) if (input.type !== 'range') input.checked = input.defaultChecked;
  $('[data-comment-field]').value = '';
  Object.assign(state, initial, { reactions: [...initial.reactions] });
  setRating($('[data-rating]'), initial.stars);
  paint();
  paintSound();
  resetLibrary();
};

// "Experimentar novamente" starts over, goes to the shelf and puts the focus on the chosen book.
for (const link of $$('[data-again]')) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    restart();
    $('#estante').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    const books = $$('[name="book"]');
    books.find((input) => input.checked).focus({ preventScroll: true });
    if (calm.matches) return;
    books.forEach((input, index) => input.nextElementSibling.animate(
      [{ translate: '0 0' }, { translate: '0 -6%' }, { translate: '0 0' }], { duration: 420, delay: index * 60, easing: 'ease-out' },
    ));
  });
}

paint();
paintSound();
resetLibrary();
setCalm();
update();
