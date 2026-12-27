// MusicGeek landing: language, the app windows, and scaling of the fixed-size pieces.
(function () {
  const DICT = window.MG_I18N;

  // ---------- language: ?lang= → saved choice → browser language → English ----------
  function initialLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'es' || q === 'en') return q;
    try {
      const saved = localStorage.getItem('mg-lang');
      if (saved === 'es' || saved === 'en') return saved;
    } catch (e) { /* storage unavailable */ }
    const langs = navigator.languages || [navigator.language || 'en'];
    return langs.some((l) => /^(es|ca|gl|eu)\b/i.test(l)) ? 'es' : 'en';
  }

  const state = {
    lang: initialLang(),
    file: 'fake',
    tab: 'analyze',
    covers: { added: false, shrunk: false, busy: null },
    conv: { format: 'aiff', rate: 'orig', bits: 'orig', phase: 'idle', done: 0, cleared: false }
  };

  function applyLang() {
    const t = DICT[state.lang];
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = t[el.dataset.i18n];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.alt = t[el.dataset.i18nAlt]; });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t[el.dataset.i18nAria]); });
    document.querySelectorAll('[data-i18n-content]').forEach((el) => { el.setAttribute('content', t[el.dataset.i18nContent]); });
    document.querySelectorAll('.langsw [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  }

  function setLang(lang) {
    if (lang === state.lang) return;
    state.lang = lang;
    try { localStorage.setItem('mg-lang', lang); } catch (e) { /* ignore */ }
    applyLang();
    draw();
  }

  // ---------- windows ----------
  function draw() {
    document.querySelectorAll('[data-app-window]').forEach((slot) => {
      // The hero window always shows Analyze; the one in "The app" section follows the tabs.
      const s = slot.hasAttribute('data-interactive') ? state : { ...state, tab: 'analyze' };
      const focused = slot.contains(document.activeElement) ? document.activeElement : null;
      const key = focused && focused.dataset.mg ? focused.dataset.mg + '|' + (focused.dataset.v || '') : null;
      slot.innerHTML = window.renderAppWindow(s);
      if (key) {
        const [mg, v] = key.split('|');
        const again = slot.querySelector(`[data-mg="${mg}"]${v ? `[data-v="${v}"]` : ''}`);
        if (again && !again.disabled) again.focus();
      }
    });
    document.querySelectorAll('.pick[data-file]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.file === state.file && (btn.closest('#app') ? state.tab === 'analyze' : true)));
    });
  }

  let convTimer = null;
  let coverTimer = null;

  function runConvert() {
    state.conv.phase = 'running';
    state.conv.done = 0;
    draw();
    convTimer = setInterval(() => {
      state.conv.done += 1;
      if (state.conv.done >= 6) {
        clearInterval(convTimer);
        state.conv.phase = 'done';
      }
      draw();
    }, 420);
  }

  const ACTIONS = {
    tab: (v) => { state.tab = v; },
    lang: (v) => setLang(v),
    file: (v) => { state.file = v; },
    'covers-add': () => { state.covers.busy = 'add'; coverTimer = setTimeout(() => { state.covers.added = true; state.covers.busy = null; draw(); }, 1100); },
    'covers-shrink': () => { state.covers.busy = 'shrink'; coverTimer = setTimeout(() => { state.covers.shrunk = true; state.covers.busy = null; draw(); }, 900); },
    'covers-reset': () => { clearTimeout(coverTimer); state.covers = { added: false, shrunk: false, busy: null }; },
    'conv-format': (v) => { state.conv.format = v; },
    'conv-rate': (v) => { state.conv.rate = v; },
    'conv-bits': (v) => { state.conv.bits = v; },
    'conv-old': () => Object.assign(state.conv, { format: 'aiff', rate: 'r44', bits: 'b16' }),
    'conv-run': () => runConvert(),
    'conv-cancel': () => { clearInterval(convTimer); state.conv.phase = 'idle'; state.conv.done = 0; },
    'conv-clear': () => { state.conv.cleared = true; },
    'conv-add': () => { state.conv.cleared = false; state.conv.phase = 'idle'; state.conv.done = 0; }
  };

  document.addEventListener('click', (e) => {
    const lang = e.target.closest('.langsw [data-lang]');
    if (lang) return setLang(lang.dataset.lang);

    const pick = e.target.closest('.pick[data-file]');
    if (pick) {
      state.file = pick.dataset.file;
      if (pick.closest('#app')) state.tab = 'analyze';
      return draw();
    }

    const ctl = e.target.closest('[data-interactive] [data-mg]');
    if (!ctl || ctl.disabled) return;
    const fn = ACTIONS[ctl.dataset.mg];
    if (!fn) return;
    fn(ctl.dataset.v);
    if (ctl.dataset.mg !== 'lang') draw();
  });

  // Arrow keys move between the window's tabs.
  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest && e.target.closest('[data-interactive] [role="tab"]');
    if (!tab || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    const order = ['analyze', 'covers', 'convert'];
    const i = order.indexOf(state.tab) + (e.key === 'ArrowRight' ? 1 : -1);
    state.tab = order[(i + order.length) % order.length];
    draw();
    const next = document.querySelector(`[data-interactive] [role="tab"][data-v="${state.tab}"]`);
    if (next) next.focus();
    e.preventDefault();
  });

  // ---------- fixed-size compositions (stage 1360px, window 840px) scaled to their box ----------
  const boxes = document.querySelectorAll('[data-scale-to]');
  const fit = (el) => el.style.setProperty('--s', el.clientWidth / Number(el.dataset.scaleTo));
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => entries.forEach((en) => fit(en.target)));
    boxes.forEach((el) => ro.observe(el));
  } else {
    const all = () => boxes.forEach(fit);
    window.addEventListener('resize', all);
    all();
  }

  ['assets/img/spec-fake.webp', 'assets/img/spec-real.webp'].forEach((src) => { new Image().src = src; });

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  applyLang();
  draw();
})();
