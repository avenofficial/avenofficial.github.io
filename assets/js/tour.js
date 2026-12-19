const tour = document.querySelector('.tour');
const choices = [...tour.querySelectorAll('details')];
const handoff = tour.querySelector('.handoff');
const feedback = handoff.querySelector('span');
function showChoice() {
  const match = choices.find(item => '#' + item.id === location.hash);
  if (!match) return;
  match.open = true;
  match.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange', showChoice);
showChoice();
choices.forEach(item => item.addEventListener('toggle', () => {
  feedback.textContent = '';
  if (item.open) choices.forEach(other => {if (other !== item) other.open = false});
}));
handoff.hidden = false;
handoff.querySelector('button').addEventListener('click', async () => {
  const selected = choices.find(item => item.open);
  const url = location.origin + location.pathname + (selected ? '#' + selected.id : '');
  try {
    await navigator.clipboard.writeText(url);
    feedback.textContent = 'Copied. Send the link to your computer.';
  } catch {
    feedback.textContent = url;
  }
});
