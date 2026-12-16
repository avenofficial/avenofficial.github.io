(() => {
  const input = document.getElementById('installer-file');
  const status = document.getElementById('check-result');
  const expected = document.querySelector('[data-installer-hash]').textContent.trim();
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    if (file.size !== 60333031) {
      status.textContent = 'Different file size. This is not the published 3.0.0-beta.1 installer. Do not run it.';
      return;
    }
    input.disabled = true;
    status.textContent = 'Checking the file on this device…';
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      status.textContent = hex === expected.toLowerCase()
        ? 'Matches the published 3.0.0-beta.1 file. This checks file integrity only. The installer is unsigned.'
        : 'Checksum mismatch. Do not run this file.';
    } catch {
      status.textContent = 'Could not verify the file. Check its SHA-256 manually.';
    } finally {
      input.disabled = false;
    }
  });
})();
