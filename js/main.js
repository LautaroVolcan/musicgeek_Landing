// MusicGeek landing: draws the app window, the fake/real toggle and the scaling.
(function () {
  const state = { file: 'fake', lang: document.documentElement.lang === 'es' ? 'es' : 'en' };

  function draw() {
    document.querySelectorAll('[data-app-window]').forEach((slot) => {
      slot.innerHTML = window.renderAppWindow(state);
    });
    document.querySelectorAll('.pick[data-file]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.file === state.file));
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.pick[data-file]');
    if (!btn || btn.dataset.file === state.file) return;
    state.file = btn.dataset.file;
    draw();
  });

  // Fixed-size compositions (stage 1360px, window 840px) scaled to their box width.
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

  // Preload the other spectrogram so the toggle is instant.
  ['assets/img/spec-fake.jpg', 'assets/img/spec-real.jpg'].forEach((src) => { new Image().src = src; });

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  draw();
})();
