// Three small enhancements. Without this file the page keeps every text and link.

// Menu on narrow screens.
const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('.menu');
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
const picker = document.querySelector('.picker');
const modes = document.querySelector('[data-modes]');
const showMode = (name) => {
  for (const mode of modes.children) mode.classList.toggle('is-active', mode.dataset.mode === name);
};
picker.hidden = false;
showMode(picker.querySelector('input:checked').value);
modes.setAttribute('aria-live', 'polite');
picker.addEventListener('change', (event) => showMode(event.target.value));

// Store action in the header, only after the one in the opening leaves by the top.
const heroStore = document.querySelector('[data-hero-store]');
if (heroStore) {
  const headerStore = document.querySelector('.header-store');
  new IntersectionObserver(([entry]) => {
    const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    headerStore.classList.toggle('is-visible', passed);
  }).observe(heroStore);
}
