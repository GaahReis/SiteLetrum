// The form writes the e-mail and the person sends it from their own account. Nothing is stored or sent by the site.
const form = document.querySelector('[data-contact]');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const to = form.dataset.contact;
  const value = (name) => form.elements[name].value.trim();
  const subject = encodeURIComponent(value('subject'));
  const body = encodeURIComponent(`${value('body')}\n\n${value('nome')}\n${value('email')}`.replace(/\r?\n/g, '\r\n'));
  if (event.submitter?.value === 'mail') location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${subject}&body=${body}`, '_blank', 'noopener');
});

// Spaces alone are not an answer.
for (const field of form.querySelectorAll('input, textarea')) {
  field.addEventListener('input', () => field.setCustomValidity(field.type !== 'email' && field.value && !field.value.trim() ? 'Preencha este campo.' : ''));
}
