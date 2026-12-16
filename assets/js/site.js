(() => {
  const header = document.querySelector('.top');
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('site-nav');
  document.documentElement.classList.add('js');
  const setMenu = open => {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  const updateScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', updateScroll, {passive:true});
  updateScroll();

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !motionPreference.matches) {
    const targets = document.querySelectorAll('.section-head, .feature-list article, .showcase-layout, .faq details, .closing, .prose > h2, .facts > div');
    const reveal = new IntersectionObserver(items => {
      let stagger = 0;
      for (const item of items) {
        if (!item.isIntersecting) continue;
        reveal.unobserve(item.target);
        item.target.classList.remove('waiting-for-reveal');
        if (!motionPreference.matches && item.target.animate)
          item.target.animate(
            [{opacity:0, transform:item.target.matches('.showcase-layout, details, video, .closing') ? 'none' : 'translateY(44px) scale(.975)'},{opacity:1,transform:'none'}],
            {duration:940,delay:Math.min(stagger++,3)*85,fill:'backwards',easing:'cubic-bezier(.2,.72,.2,1)'});
      }
    }, {threshold:0,rootMargin:"0px 0px -3%"});
    targets.forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight + 20) {
        el.classList.add('waiting-for-reveal');
        reveal.observe(el);
      }
    });
    motionPreference.addEventListener('change', () => {
      if (motionPreference.matches) {
        reveal.disconnect();
        targets.forEach(el => el.classList.remove('waiting-for-reveal'));
      }
    });
  }
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('page-hidden', document.hidden));

  const backdrop = document.querySelector('.glass-backdrop');
  if (backdrop) {
    const hero = document.querySelector('.hero');
    const showcase = document.querySelector('.showcase-bg');
    let waiting = false;
    const paint = () => {
      waiting = false;
      const start = Math.min(innerHeight * .18, hero.offsetHeight * .25);
      const end = Math.max(start + innerHeight * .9, showcase.offsetTop - innerHeight * .30);
      const t = motionPreference.matches ? 0 : Math.max(0, Math.min(1, (scrollY - start) / (end - start)));
      backdrop.style.setProperty('--glass-blend', (t * t * (3 - 2 * t)).toFixed(4));
    };
    const requestPaint = () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(paint);
    };
    window.addEventListener('scroll', requestPaint, {passive:true});
    window.addEventListener('resize', requestPaint);
    motionPreference.addEventListener('change', requestPaint);
    paint();
  }

  const imageDialog = document.getElementById('app-image-dialog');
  if (imageDialog && typeof imageDialog.showModal === 'function') {
    const full = document.getElementById('app-image-full');
    const close = document.getElementById('app-image-close');
    const heading = document.getElementById('app-image-title');
    let opener;
    document.querySelectorAll('[data-expand]').forEach(button => button.addEventListener('click', () => {
      opener = button;
      const isHero = button.dataset.expand === 'hero';
      const source = isHero ? document.querySelector('.hero-media figure > img') : document.getElementById('showcase-image');
      heading.textContent = isHero ? 'Choose a space · Aven' :
        document.getElementById('screen-title').textContent + ' · Aven';
      full.src = source.currentSrc || source.src;
      full.alt = source.alt;
      imageDialog.showModal();
      close.focus();
    }));
    close.addEventListener('click', () => imageDialog.close());
    imageDialog.addEventListener('close', () => opener?.focus());
    imageDialog.addEventListener('click', event => { if (event.target === imageDialog) imageDialog.close(); });
  }

  const tabs = Array.from(document.querySelectorAll('[role=tab]'));
  if (!tabs.length) return;
  const screens = [["dashboard","Dashboard","See your active resolver, connection status, and recent benchmarks in one place."],["explorer","DNS Explorer","Compare saved response times and reliability, favorite providers, and benchmark your own DNS."],["monitor","Live Monitor","Review DNS and router measurements over time. Pause monitoring whenever you need to."],["traffic","Network Usage","Start an optional Windows capture to review upload, download, and session totals by application."],["gaming","3D Aim Trainer","Choose from five exercises, adjust sensitivity and track your accuracy over time."],["diagnostics","Diagnostics","Check whether your resolver responds, your router answers, and an HTTPS endpoint is reachable."],["profiles","Network Profiles","Review saved samples and benchmarks for the selected connection."],["settings","Settings","Manage startup, monitoring intervals, budgets, recovery and preferences."]];
  const original = document.getElementById('showcase-image');
  const panel = document.getElementById('screen-panel');
  const title = document.getElementById('screen-title');
  const description = document.getElementById('screen-description');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Warm the next view on intent, without downloading the whole gallery.
  const warmed = new Map();
  tabs.forEach((tab, i) => {
    const warm = () => {
      if (warmed.has(i) || navigator.connection?.saveData) return;
      const img = new Image();
      warmed.set(i, img);
      img.src = new URL(screens[i][0] + (screens[i][0]==='gaming'?'.png':'.webp'), original.src).href;
    };
    tab.addEventListener('pointerenter', warm);
    tab.addEventListener('focus', warm);
  });
  let pending = 0;
  let currentIndex = 0;
  let copyTransition;
  let transition;
  let outgoing;
  const imageBase = new URL('.', original.src);
  function cleanup() {
    transition?.cancel();
    copyTransition?.cancel();
    outgoing?.remove();
    outgoing = null;
  }
  reduced.addEventListener('change', () => { if (reduced.matches) cleanup(); });
  function select(index, focus) {
    const [key, name, text] = screens[index];
    const request = ++pending;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    if (focus) tabs[index].focus();
    panel.setAttribute('aria-labelledby', tabs[index].id);

    const asset = new URL(key + (key==='gaming'?'.png':'.webp'), imageBase).href;
    if (original.src === asset) { title.textContent = name; description.textContent = text; return; }
    const preload = new Image();
    preload.onload = () => {
      if (request !== pending) return;
      cleanup();
      const direction = index > currentIndex ? 1 : -1;
      currentIndex = index;
      title.textContent = name;
      description.textContent = text;
      if (!reduced.matches && original.animate) {
        outgoing = original.cloneNode();
        outgoing.removeAttribute('id');
        outgoing.alt = '';
        outgoing.setAttribute('aria-hidden', 'true');
        outgoing.classList.add('outgoing-screen');
        original.parentElement.append(outgoing);
        const layer = outgoing;
        layer.animate([
          {opacity:1,transform:'translateX(0) scale(1)'},
          {opacity:0,transform:'translateX(' + (-direction * 18) + '%) scale(.94)'}
        ],{duration:780,easing:'cubic-bezier(.3,.55,.3,1)'}).onfinish = () => layer.remove();
        transition = original.animate([
          {opacity:.12,transform:'translateX(' + (direction * 22) + '%) scale(.955)'},
          {opacity:1,transform:'none'}
        ],{duration:980,easing:'cubic-bezier(.18,.75,.22,1)'});
        copyTransition = title.parentElement.animate([{opacity:.3,transform:'translateY(19px)'},{opacity:1,transform:'none'}],
          {duration:740,delay:90,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'});
      }
      original.src = asset;
      original.alt = 'Aven ' + name + ' with demonstration data';
    };
    preload.onerror = () => {
      if (request !== pending) return;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === currentIndex));
        tab.tabIndex = i === currentIndex ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tabs[currentIndex].id);
      if (document.activeElement === tabs[index]) tabs[currentIndex].focus();
    };
    preload.src = asset;
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index, false));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(next, true);
    });
  });
})();
