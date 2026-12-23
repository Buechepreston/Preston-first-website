(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js-enabled');
  const $ = id => document.getElementById(id);
  const year = $('year');
  if (year) year.textContent = new Date().getFullYear();

  // Theme preference: local only, no analytics or tracking.
  const themeButton = $('theme-toggle');
  const themeIcon = $('theme-icon');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const preference = matchMedia('(prefers-color-scheme: dark)');
  let storedTheme = null;
  try { storedTheme = localStorage.getItem('pb-theme'); } catch (_) {}
  function theme(value) {
    root.dataset.theme = value;
    const dark = value === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeButton.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeIcon.textContent = dark ? '☀' : '☾';
    themeMeta?.setAttribute('content', dark ? '#1f1e1c' : '#f5f1e9');
  }
  theme(storedTheme === 'dark' || storedTheme === 'light' ? storedTheme : (preference.matches ? 'dark' : 'light'));
  themeButton.hidden = false;
  themeButton.addEventListener('click', () => {
    storedTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    theme(storedTheme);
    try { localStorage.setItem('pb-theme', storedTheme); } catch (_) {}
  });
  preference.addEventListener?.('change', event => { if (!storedTheme) theme(event.matches ? 'dark' : 'light'); });

  const menu = $('site-nav'), menuButton = $('menu-toggle');
  menuButton.hidden = false;
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus(); } });
  matchMedia('(min-width: 781px)').addEventListener?.('change', () => setMenu(false));

  // Search is a local index of the actual public portfolio, without network calls.
  const searchItems = [
    ['About Preston', '#about', 'Actor, comedian, advertising management, Michigan State, East Lansing, headshot'],
    ['Acting demo reel', '#reel', 'Video, screen acting, casting, 1:49'],
    ['Acting credits', '#performance', 'Film, theater, commercial, union, height, agency, training, skills'],
    ['Bowling Alone', '#bowling-alone', 'Wolf, Tim Wilson, IMDb, speaking role, independent film'],
    ['All My Sons', '#all-my-sons', 'Bert, Purple Rose Theatre Company, professional theater'],
    ['Faygo', '#faygo', 'Featured talent, commercial, social media, photography, Instagram'],
    ['Marlo Beauty School', '#marlo', 'Hair transformation, featured hair model, commercial, July 2026'],
    ['Batman Scene Recreation', '#batman', 'Lead, Grand Valley State University, theatre class'],
    ['Diabolical Wintermoon Mysticism', '#wintermoon', 'Steve, supporting, Dan Stewart, Triplefour Films'],
    ['Comedy', '#comedy', 'Stand-up, improv groups, live audience, character comedy'],
    ['Advertising portfolio', '#work', 'Michigan State University, advertising management, strategy, research, marketing, business minor'],
    ['VERV Beverages', '#verv', 'Media planning, budget, forecasts, ADV 350, personas'],
    ['Worth Every Wear — lululemon', '#lululemon', 'Consumer research, survey, creative brief, ADV 342, TikTok, Instagram'],
    ['Beat Your Future Self — Nike', '#nike', 'Graphics, copy, presentation, sports marketing, AI coaching, ADV 205'],
    ['Intel Sustainability Website', '#intel', 'Global Career Accelerator, website, localization, GitHub Pages'],
    ['Acting résumé (PDF)', 'assets/docs/Acting-Resume.pdf?v=20261222', 'Casting, resume, download, credits, skills'],
    ['Advertising résumé (PDF)', 'assets/docs/Professional-Resume.pdf?v=20261222', 'Professional resume, download, internships, hiring, employment, education'],
    ['IMDb profile', 'https://www.imdb.com/name/nm18472658/', 'Screen credits, actor profile'],
    ['Contact', '#contact', 'Email, copy email, bookings, inquiries, collaborations']
  ];
  const dialog = $('search-dialog'), open = $('search-open'), close = $('search-close'), input = $('search-input'), results = $('search-results'), count = $('search-count');
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let navigationFromSearch = false;
  function renderSearch() {
    const query = normalize(input.value.trim());
    const words = query.split(/\s+/).filter(Boolean);
    const matches = searchItems.filter(item => words.every(word => normalize(item[0] + ' ' + item[2]).includes(word)));
    results.replaceChildren();
    count.textContent = query ? matches.length + (matches.length === 1 ? ' result' : ' results') : 'Browse portfolio';
    if (!matches.length) {
      const li = document.createElement('li');
      li.textContent = 'No matches. Try a project name, “acting”, “resume” or “contact”.';
      li.style.padding = '12px 4px';
      results.append(li);
    }
    matches.forEach(([name, href, description]) => {
      const li = document.createElement('li'), link = document.createElement('a'), title = document.createElement('strong'), hint = document.createElement('span');
      link.href = href; title.textContent = name; hint.textContent = description;
      if (!href.startsWith('#')) { link.target = '_blank'; link.rel = 'noopener'; }
      link.append(title, hint); li.append(link); results.append(li);
      link.addEventListener('click', event => {
        if (href.startsWith('#')) {
          event.preventDefault();
          navigationFromSearch = true;
          dialog.close();
          location.hash = href;
          const destination = document.querySelector(href);
          if (destination) { destination.setAttribute('tabindex', '-1'); destination.focus({preventScroll:true}); destination.scrollIntoView({block:'start'}); }
        } else dialog.close();
      });
    });
  }
  function openSearch() {
    if (dialog.open) return;
    setMenu(false); input.value = ''; renderSearch(); dialog.showModal(); input.focus();
  }
  if (typeof dialog.showModal === 'function') {
    open.hidden = false;
    open.addEventListener('click', openSearch);
    close.addEventListener('click', () => dialog.close());
    input.addEventListener('input', renderSearch);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => { if (!navigationFromSearch) open.focus(); navigationFromSearch = false; });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
    });
  }

  const copy = $('copy-email-btn'), status = $('copy-status');
  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(copy.dataset.email);
      status.textContent = 'Email copied to clipboard.';
      copy.textContent = 'Copied!';
      setTimeout(() => { copy.textContent = 'Copy email'; }, 2400);
    } catch (_) {
      status.textContent = 'Could not copy automatically. Select the email address above, or use Send an email.';
    }
  });

  const video = $('demo-video'), videoError = $('video-error');
  const revealError = () => { videoError.hidden = false; };
  video.addEventListener('error', revealError);
  video.querySelector('source').addEventListener('error', revealError);
  video.addEventListener('loadedmetadata', () => { videoError.hidden = true; });

  const progress = $('progress'), topButton = $('back-top');
  let scheduled = false;
  const navSections = [...document.querySelectorAll('.nav a')].map(link => ({link, section: document.querySelector(link.getAttribute('href'))}));
  function updateScroll() {
    const total = root.scrollHeight - innerHeight;
    progress.style.width = (total > 0 ? Math.min(100, Math.max(0, scrollY / total * 100)) : 0) + '%';
    topButton.hidden = scrollY < 650 && document.activeElement !== topButton;
    let active = null;
    navSections.forEach(item => { if (item.section?.getBoundingClientRect().top <= 160) active = item; });
    navSections.forEach(item => { if (item === active) item.link.setAttribute('aria-current', 'true'); else item.link.removeAttribute('aria-current'); });
    scheduled = false;
  }
  function scheduleScroll() { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }
  window.addEventListener('scroll', scheduleScroll, {passive:true});
  window.addEventListener('resize', scheduleScroll);
  topButton.addEventListener('click', () => { document.querySelector('.wordmark').focus({preventScroll:true}); window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); });
  topButton.addEventListener('blur', scheduleScroll);
  updateScroll();
})();
