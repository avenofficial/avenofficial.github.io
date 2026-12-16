(() => {
  const dialog = document.querySelector('#mac-picker');
  if (!dialog?.showModal) return;
  const chips = dialog.querySelector('#mac-chips');
  const formats = dialog.querySelector('#mac-formats');
  const back = dialog.querySelector('.mac-back');
  let selected;

  function showFormats(chip) {
    selected = chip;
    const label = chip.querySelector('strong').textContent;
    formats.querySelector('h2').textContent = label;
    for (const link of formats.querySelectorAll('a')) {
      const ext = link.dataset.format;
      const source = ext === 'dmg' ? chip.dataset.zip.replace('mac-v3.0.0-beta.1/Aven-Mac-', 'mac-v2.7.1-preview.1/Aven-DNS-Mac-') : chip.dataset.zip;
      link.href = source.replace(/\.zip$/, '.' + ext);
      link.download = link.href.split('/').pop();
      link.setAttribute('aria-label', 'Download ' + link.querySelector('strong').textContent + ' for ' + label);
    }
    chips.hidden = true;
    formats.hidden = false;
    dialog.setAttribute('aria-labelledby', 'mac-format-heading');
    dialog.setAttribute('aria-describedby', 'mac-format-help mac-note');
    dialog.scrollTop = 0;
    formats.querySelector('h2').focus({preventScroll:true});
  }
  function showChips() {
    formats.hidden = true;
    chips.hidden = false;
    dialog.setAttribute('aria-labelledby', 'mac-heading');
    dialog.setAttribute('aria-describedby', 'mac-help mac-note');
    dialog.scrollTop = 0;
  }
  document.querySelectorAll('[data-mac]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    showChips();
    dialog.showModal();
    chips.querySelector('button').focus({preventScroll:true});
  }));
  chips.querySelectorAll('button').forEach(button => button.addEventListener('click', () => showFormats(button)));
  back.addEventListener('click', () => {
    showChips();
    selected.focus({preventScroll:true});
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();
