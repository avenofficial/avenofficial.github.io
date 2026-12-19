(() => {
  const input = document.querySelector('#query');
  const buttons = [...document.querySelectorAll('.filters button')];
  const guides = [...document.querySelectorAll('.guides details')];
  const reset = document.querySelector('#reset');
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const index = guides.map(g => normalize(g.textContent + g.dataset.tags));
  function filter(active) {
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === active)));
    const terms = input.value.split(/\s+/).map(normalize).filter(Boolean);
    let count = 0;
    guides.forEach((g, i) => {
      g.hidden = (active !== buttons[0] && active.textContent !== g.dataset.group) ||
        !terms.every(t => index[i].includes(t));
      if (!g.hidden) count++;
    });
    document.querySelector('#matches').textContent = count
      ? count + (count === 1 ? ' answer' : ' answers')
      : 'No matches. Try a shorter search or ask the community below.';
    reset.hidden = !input.value && active === buttons[0];
  }
  function clear() {
    input.value = '';
    filter(buttons[0]);
  }
  function reveal() {
    const guide = guides.find(g => '#' + g.id === location.hash);
    if (!guide) return;
    if (guide.hidden) clear();
    guide.open = true;
    guide.scrollIntoView({block:'start',behavior:'instant'});
  }
  buttons.forEach(b => b.addEventListener('click', () => filter(b)));
  input.addEventListener('input', () => filter(buttons.find(b => b.getAttribute('aria-pressed') === 'true')));
  reset.addEventListener('click', () => {clear(); input.focus()});
  window.addEventListener('hashchange', reveal);
  document.querySelector('#tools').hidden = false;
  filter(buttons[0]);
  reveal();
})();
