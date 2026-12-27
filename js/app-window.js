/*
 * The MusicGeek window, drawn to match the real app (v0.10, SwiftUI).
 * renderAppWindow({ file: 'fake' | 'real', lang: 'en' | 'es' }) returns its HTML.
 * Texts come from the app's own strings: keep them in sync when the app changes.
 */
(function () {
  const H = 234;        // spectrogram height in px
  const NYQ = 22050;    // 44.1 kHz / 2
  const yOf = (hz) => (H * (1 - hz / NYQ)).toFixed(1);
  const TICKS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

  const FILES = {
    fake: { name: 'track_07', mid: '3:06', dur: '6:12', bitrate: '912 kbps', size: '42.4', lufs: '-8.9', lra: '5.2', tp: '-0.3', spec: 'assets/img/spec-fake.jpg' },
    real: { name: 'track_08', mid: '2:54', dur: '5:48', bitrate: '1.012 kbps', size: '44.1', lufs: '-9.6', lra: '6.1', tp: '-0.8', spec: 'assets/img/spec-real.jpg' }
  };

  const ICONS = {
    logo: '<svg width="24" height="24" viewBox="0 0 64 64" aria-hidden="true"><polyline points="6,46 6,20 18,40 30,14 42,46 42,30" fill="none" stroke="#ECECEE" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="44" r="4.5" fill="#B23730"/></svg>',
    analyze: '<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true"><path d="M0.5 6 L3.5 6 L5 2 L7.5 10.5 L9.5 4 L10.8 6 L13.5 6" fill="none" stroke="#B23730" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    artwork: '<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true"><rect x="0.7" y="0.7" width="12.6" height="10.6" rx="2" fill="none" stroke="#8E8E93" stroke-width="1.3"/><path d="M1.5 9.5 L5 6 L7.5 8.5 L9.5 6.5 L12.5 9.5" fill="none" stroke="#8E8E93" stroke-width="1.2"/><circle cx="9.5" cy="3.8" r="1.1" fill="#8E8E93"/></svg>',
    convert: '<svg width="13" height="12" viewBox="0 0 13 12" aria-hidden="true"><path d="M2 5 A4.5 4.5 0 0 1 10.3 3 M11 7 A4.5 4.5 0 0 1 2.7 9" fill="none" stroke="#8E8E93" stroke-width="1.3" stroke-linecap="round"/><path d="M10.6 0.8 L10.5 3.3 L8 3.2 M2.4 11.2 L2.5 8.7 L5 8.8" fill="none" stroke="#8E8E93" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    book: '<svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true"><path d="M1 2 C3 1 5.5 1 7.5 2.5 C9.5 1 12 1 14 2 L14 12.5 C12 11.5 9.5 11.5 7.5 13 C5.5 11.5 3 11.5 1 12.5 Z M7.5 2.5 L7.5 13" fill="none" stroke="#8E8E93" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    help: '<svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true"><circle cx="7.5" cy="7.5" r="6.7" fill="none" stroke="#8E8E93" stroke-width="1.2"/><path d="M5.6 5.8 C5.6 4.4 9.4 4.4 9.4 6 C9.4 7.3 7.5 7.3 7.5 8.8" fill="none" stroke="#8E8E93" stroke-width="1.2" stroke-linecap="round"/><circle cx="7.5" cy="10.9" r="0.8" fill="#8E8E93"/></svg>',
    export: '<svg width="11" height="12" viewBox="0 0 11 12" aria-hidden="true"><path d="M5.5 1 L5.5 7.5 M3 5.2 L5.5 7.7 L8 5.2 M1 7 L1 11 L10 11 L10 7" fill="none" stroke="#ECECEE" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1 L5 9 M1 5 L9 5" stroke="#ECECEE" stroke-width="1.3" stroke-linecap="round"/></svg>',
    warn: '<svg class="mg-icon-fake" width="24" height="22" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 1.5 L23 20.5 L1 20.5 Z" fill="#E0A030" stroke="#E0A030" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 8 L12 14" stroke="#1C1C1E" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="#1C1C1E"/></svg>',
    ok: '<svg class="mg-icon-real" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 L14.6 3.2 L18 2.9 L18.7 6.2 L21.7 7.9 L20.4 11 L21.7 14.1 L18.7 15.8 L18 19.1 L14.6 18.8 L12 21 L9.4 18.8 L6 19.1 L5.3 15.8 L2.3 14.1 L3.6 11 L2.3 7.9 L5.3 6.2 L6 2.9 L9.4 3.2 Z" fill="#34C759"/><path d="M7.5 11 L10.7 14 L16.5 8" fill="none" stroke="#1C1C1E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function strings(isFake, en) {
    const L = (es, e) => (en ? e : es);
    return {
      analyze: L('Analizar', 'Analyze'), artwork: L('Carátulas', 'Artwork'), convert: L('Convertir', 'Convert'),
      export: L('Exportar PNG', 'Export PNG'), another: L('Analizar otra…', 'Analyze another…'),
      specAlt: L('Espectrograma del archivo', 'Spectrogram of the file'),
      cut: L('corte 16 kHz', 'cutoff 16 kHz'),
      verdict: isFake ? L('Viene de un archivo con pérdida', 'Comes from a lossy file') : L('Lossless real (probable)', 'Real lossless (likely)'),
      detail: isFake
        ? L('Corte abrupto en 16 kHz, lo típico de un MP3/AAC de 128 kbps convertido a FLAC. Que sea FLAC no lo hace lossless.', 'Sharp cutoff at 16 kHz, typical of a 128 kbps MP3/AAC converted to FLAC. Being FLAC doesn’t make it lossless.')
        : L('Tiene contenido hasta 21,8 kHz, sin el corte típico de la compresión con pérdida.', 'It has content up to 21.8 kHz, with no cutoff typical of lossy compression.'),
      helper: L('Es una estimación a partir del espectro. Algunos AAC de alta tasa no cortan los agudos y no se pueden detectar así.', 'This is an estimate based on the spectrum. Some high-bitrate AAC files don’t cut the highs and can’t be detected this way.'),
      guide: L('Guía', 'Guide'), fullGuide: L('Guía completa', 'Full guide'),
      gTitle: L('Lossless (sin pérdida)', 'Lossless'),
      gWhat: L('Guarda el audio exactamente como salió del master. FLAC, ALAC, AIFF y WAV pueden serlo.', 'Stores the audio exactly as it came out of the master. FLAC, ALAC, AIFF and WAV can be lossless.'),
      gWhy: L('Es la mejor calidad posible. Ojo: que un archivo sea FLAC no garantiza que sea lossless de verdad. Si lo convirtieron desde un MP3, sigue sonando como el MP3.', 'It’s the best possible quality. Careful: a FLAC file isn’t guaranteed to be truly lossless. If it was converted from an MP3, it still sounds like the MP3.'),
      format: L('Formato', 'Format'), rate: L('Frecuencia', 'Sample rate'), channels: L('Canales', 'Channels'),
      stereo: L('Estéreo', 'Stereo'), duration: L('Duración', 'Duration'), size: L('Tamaño', 'Size'),
      cover: L('Carátula', 'Artwork'), range: L('Rango (LRA)', 'Range (LRA)'), licenses: L('Licencias', 'Licenses')
    };
  }

  window.renderAppWindow = function ({ file = 'fake', lang = 'en', version = 'v0.10' } = {}) {
    const isFake = file === 'fake';
    const en = lang === 'en';
    const f = FILES[isFake ? 'fake' : 'real'];
    const t = strings(isFake, en);
    const dec = (s) => (en ? s : s.replace('.', ','));
    const cutTop = H * (1 - 16000 / NYQ);

    const axis = TICKS.map((k) => `<span style="top:${yOf(k * 1000)}px">${k}k</span>`).join('');
    const grid = TICKS.map((k) => `<div class="mg-grid" style="top:${yOf(k * 1000)}px"></div>`).join('');
    const rows = [
      [t.format, 'FLAC'], [t.rate, dec('44.1') + ' kHz'], ['Bits', '16 bits'], ['Bitrate', f.bitrate],
      [t.channels, t.stereo], [t.duration, f.dur], [t.size, dec(f.size) + ' MB'], [t.cover, '600 × 600']
    ].map(([k, v]) => `<div class="mg-row"><span>${k}</span><span>${v}</span></div>`).join('');

    return `
<div class="mg" data-file="${isFake ? 'fake' : 'real'}" role="img" aria-label="MusicGeek window analyzing ${f.name}.flac">
  <div class="mg-head">
    <div class="mg-logo">${ICONS.logo}<span>MusicGeek</span></div>
    <div class="mg-spacer"></div>
    <div class="mg-tabs">
      <div class="mg-tab is-on">${ICONS.analyze}${t.analyze}</div>
      <div class="mg-tab">${ICONS.artwork}${t.artwork}</div>
      <div class="mg-tab">${ICONS.convert}${t.convert}</div>
    </div>
    <div class="mg-spacer"></div>
    <div class="mg-tools">
      <div class="mg-lang"><span class="${en ? '' : 'is-on'}">ES</span><span class="${en ? 'is-on' : ''}">EN</span></div>
      ${ICONS.book}${ICONS.help}
    </div>
  </div>

  <div class="mg-body">
    <div class="mg-file">
      <div class="mg-file__name"><div class="mg-title">${f.name}</div><div class="mg-sub">${f.name}.flac</div></div>
      <div class="mg-btn">${ICONS.export}${t.export}</div>
      <div class="mg-btn">${ICONS.plus}${t.another}</div>
    </div>

    <div class="mg-spec">
      <div class="mg-axis">${axis}</div>
      <div class="mg-plot">
        <div class="mg-img">
          <img src="${f.spec}" alt="${t.specAlt}">
          ${grid}
          <div class="mg-cut" style="top:${cutTop.toFixed(1)}px"></div>
          <div class="mg-cutlabel" style="top:${Math.max(2, cutTop - 20).toFixed(1)}px">${t.cut}</div>
        </div>
        <div class="mg-time"><span>0:00</span><span>${f.mid}</span><span>${f.dur}</span></div>
      </div>
    </div>

    <div class="mg-cols">
      <div class="mg-left">
        <div class="mg-card">
          <div class="mg-verdict">${ICONS.warn}${ICONS.ok}<span>${t.verdict}</span></div>
          <div class="mg-text">${t.detail}</div>
          <div class="mg-hr"></div>
          <div class="mg-help">${t.helper}</div>
        </div>
        <div class="mg-card">
          <div class="mg-guidehead"><span>${t.guide}</span><span>${t.fullGuide}</span></div>
          <div class="mg-guidetitle">${t.gTitle}</div>
          <div class="mg-text">${t.gWhat}</div>
          <div class="mg-why">${t.gWhy}</div>
        </div>
      </div>
      <div class="mg-right">
        <div class="mg-card mg-card--rows">${rows}</div>
        <div class="mg-card mg-card--rows">
          <div class="mg-row"><span>Loudness</span><span>${dec(f.lufs)} LUFS</span></div>
          <div class="mg-row"><span>${t.range}</span><span>${dec(f.lra)} LU</span></div>
          <div class="mg-row"><span>True peak</span><span>${dec(f.tp)} dBTP</span></div>
        </div>
      </div>
    </div>
  </div>

  <div class="mg-hr"></div>
  <div class="mg-foot">
    <span>Developed by <b>Croscat Studio</b></span>
    <span class="mg-spacer"></span>
    <small>${t.licenses}</small>
    <small>${version}</small>
  </div>
</div>`;
  };
})();
