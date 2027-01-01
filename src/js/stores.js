// The answer of the store buttons before the release, in every page that has them.
document.addEventListener('click', ({ target }) => {
  const soon = target.closest('[data-soon]');
  if (!soon) return;
  const name = soon.dataset.soon;
  for (const note of document.querySelectorAll('.soon')) note.textContent = '';
  soon.parentElement.querySelector('.soon').textContent = `O Letrum ainda não está ${name === 'Google Play' ? 'no' : 'na'} ${name}. Chega em breve.`;
});
