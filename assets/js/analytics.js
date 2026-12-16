(() => {
  const configured = document.querySelector('meta[name="aven-analytics"]')?.content;
  if (!configured || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;

  let backend;
  try { backend = new URL(configured); }
  catch { return; }
  if (backend.protocol !== 'https:' || !crypto.randomUUID) return;

  let lastDay, browserId;
  function recordVisit() {
    if (document.visibilityState !== 'visible') return;
    const day = new Date().toISOString().slice(0, 10);
    if (lastDay !== day) {
      lastDay = day;
      browserId = crypto.randomUUID().replaceAll('-', '');
      try {
        const key = 'aven-analytics-browser';
        const stored = JSON.parse(localStorage.getItem(key) || 'null');
        if (stored?.day === day && /^[a-f0-9]{32}$/.test(stored.id)) browserId = stored.id;
        else localStorage.setItem(key, JSON.stringify({ day, id: browserId }));
      } catch { /* Reuse this page's temporary identifier. */ }
    }
    fetch(new URL('/visit', backend), {
      method: 'POST',
      body: browserId,
      mode: 'no-cors',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer'
    }).catch(() => {});
  }

  document.addEventListener('visibilitychange', recordVisit);
  window.setInterval(recordVisit, 25000);
  recordVisit();
})();
