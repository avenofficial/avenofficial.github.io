(() => {
  const input = document.getElementById('installer-file');
  const status = document.getElementById('check-result');
  input.addEventListener('change', async () => {
    const file = input.files[0];
    status.textContent = '';
    if (!file) return;
    const matches = [...document.querySelectorAll('.editions article')].filter(card => Number(card.dataset.size) === file.size);
    if (!matches.length) {
      status.textContent = 'File size differs from both published Windows installers. Do not run this file.';
      return;
    }
    input.disabled = true;
    status.textContent = 'Checking the file on this device…';
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      const match = matches.find(card => card.querySelector('code').textContent.trim().toLowerCase() === hex);
      status.textContent = match
        ? 'Matches the published ' + match.dataset.version + ' file. This checks file integrity only. The installer is unsigned.'
        : 'Checksum mismatch. Do not run this file.';
    } catch {
      status.textContent = 'Could not verify the file. Check its SHA-256 manually.';
    } finally {
      input.disabled = false;
    }
  });
})();
