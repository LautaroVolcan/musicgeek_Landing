/*
 * The MusicGeek window, drawn to match the real app (v0.10, SwiftUI).
 *
 *   renderAppWindow(state) -> HTML string
 *
 * state = {
 *   lang: 'en' | 'es',
 *   tab:  'analyze' | 'covers' | 'convert',
 *   file: 'fake' | 'real',                               // Analyze
 *   covers: { added, shrunk, busy },                     // Artwork
 *   conv: { format, rate, bits, phase, done, cleared }   // Convert
 * }
 *
 * Interactive controls carry data-mg="action" (and data-v="value"); js/main.js handles them.
 * The texts are the app's own strings (its Spanish uses voseo, like the app). Keep them in sync.
 */
(function () {
  // ---------- shared ----------
  const H = 234, NYQ = 22050;
  const yOf = (hz) => (H * (1 - hz / NYQ)).toFixed(1);
  const TICKS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const I = {
    logo: '<svg width="24" height="24" viewBox="0 0 64 64" aria-hidden="true"><polyline points="6,46 6,20 18,40 30,14 42,46 42,30" fill="none" stroke="#ECECEE" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="44" r="4.5" fill="#B23730"/></svg>',
    analyze: (c) => `<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true"><path d="M0.5 6 L3.5 6 L5 2 L7.5 10.5 L9.5 4 L10.8 6 L13.5 6" fill="none" stroke="${c}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
    photo: (c, w = 14, h = 12) => `<svg width="${w}" height="${h}" viewBox="0 0 14 12" aria-hidden="true"><rect x="0.7" y="0.7" width="12.6" height="10.6" rx="2" fill="none" stroke="${c}" stroke-width="1.3"/><path d="M1.5 9.5 L5 6 L7.5 8.5 L9.5 6.5 L12.5 9.5" fill="none" stroke="${c}" stroke-width="1.2"/><circle cx="9.5" cy="3.8" r="1.1" fill="${c}"/></svg>`,
    convert: (c, s = 1) => `<svg width="${13 * s}" height="${12 * s}" viewBox="0 0 13 12" aria-hidden="true"><path d="M2 5 A4.5 4.5 0 0 1 10.3 3 M11 7 A4.5 4.5 0 0 1 2.7 9" fill="none" stroke="${c}" stroke-width="${(1.3 / Math.sqrt(s)).toFixed(2)}" stroke-linecap="round"/><path d="M10.6 0.8 L10.5 3.3 L8 3.2 M2.4 11.2 L2.5 8.7 L5 8.8" fill="none" stroke="${c}" stroke-width="${(1.3 / Math.sqrt(s)).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    book: '<svg width="15" height="14" viewBox="0 0 15 14" aria-hidden="true"><path d="M1 2 C3 1 5.5 1 7.5 2.5 C9.5 1 12 1 14 2 L14 12.5 C12 11.5 9.5 11.5 7.5 13 C5.5 11.5 3 11.5 1 12.5 Z M7.5 2.5 L7.5 13" fill="none" stroke="#8E8E93" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    help: '<svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true"><circle cx="7.5" cy="7.5" r="6.7" fill="none" stroke="#8E8E93" stroke-width="1.2"/><path d="M5.6 5.8 C5.6 4.4 9.4 4.4 9.4 6 C9.4 7.3 7.5 7.3 7.5 8.8" fill="none" stroke="#8E8E93" stroke-width="1.2" stroke-linecap="round"/><circle cx="7.5" cy="10.9" r="0.8" fill="#8E8E93"/></svg>',
    export: '<svg width="11" height="12" viewBox="0 0 11 12" aria-hidden="true"><path d="M5.5 1 L5.5 7.5 M3 5.2 L5.5 7.7 L8 5.2 M1 7 L1 11 L10 11 L10 7" fill="none" stroke="#ECECEE" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1 L5 9 M1 5 L9 5" stroke="#ECECEE" stroke-width="1.3" stroke-linecap="round"/></svg>',
    warn: (s = 24) => `<svg width="${s}" height="${(s * 22 / 24).toFixed(1)}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 1.5 L23 20.5 L1 20.5 Z" fill="#E0A030" stroke="#E0A030" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 8 L12 14" stroke="#1C1C1E" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="#1C1C1E"/></svg>`,
    seal: (s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 L14.6 3.2 L18 2.9 L18.7 6.2 L21.7 7.9 L20.4 11 L21.7 14.1 L18.7 15.8 L18 19.1 L14.6 18.8 L12 21 L9.4 18.8 L6 19.1 L5.3 15.8 L2.3 14.1 L3.6 11 L2.3 7.9 L5.3 6.2 L6 2.9 L9.4 3.2 Z" fill="#34C759"/><path d="M7.5 11 L10.7 14 L16.5 8" fill="none" stroke="#1C1C1E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    check: '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.5" fill="#34C759"/><path d="M4 7.2 L6.1 9.2 L10 5" fill="none" stroke="#1C1C1E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    minus: '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" stroke="#8E8E93" stroke-width="1.2"/><path d="M4.2 7 L9.8 7" stroke="#8E8E93" stroke-width="1.3" stroke-linecap="round"/></svg>',
    shrink: (c) => `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M13 1 L8.5 5.5 M8.5 2 L8.5 5.5 L12 5.5 M1 13 L5.5 8.5 M2 8.5 L5.5 8.5 L5.5 12" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    xmark: '<svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M1 1 L7 7 M7 1 L1 7" stroke="#8E8E93" stroke-width="1.6" stroke-linecap="round"/></svg>',
    tick: '<svg width="11" height="11" viewBox="0 0 11 11" aria-hidden="true"><path d="M1.5 5.8 L4.2 8.4 L9.5 2.6" fill="none" stroke="#B23730" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    speaker: (c) => `<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><rect x="1" y="1" width="14" height="16" rx="3" fill="none" stroke="${c}" stroke-width="1.3"/><circle cx="8" cy="11" r="3.3" fill="none" stroke="${c}" stroke-width="1.3"/><circle cx="8" cy="4.6" r="1.2" fill="${c}"/></svg>`,
    folder: '<svg width="12" height="10" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 2 Q1 1 2 1 L4.5 1 L5.6 2.3 L10 2.3 Q11 2.3 11 3.3 L11 8.5 Q11 9.3 10 9.3 L2 9.3 Q1 9.3 1 8.5 Z" fill="none" stroke="#ECECEE" stroke-width="1.1" stroke-linejoin="round"/></svg>'
  };

  // ---------- Analyze ----------
  const FILES = {
    fake: { name: 'track_07', mid: '3:06', dur: '6:12', bitrate: '912 kbps', size: '42.4', lufs: '-8.9', lra: '5.2', tp: '-0.3', spec: 'assets/img/spec-fake.webp' },
    real: { name: 'track_08', mid: '2:54', dur: '5:48', bitrate: '1.012 kbps', size: '44.1', lufs: '-9.6', lra: '6.1', tp: '-0.8', spec: 'assets/img/spec-real.webp' }
  };

  function analyzeView(st, L, dec) {
    const isFake = st.file !== 'real';
    const f = FILES[isFake ? 'fake' : 'real'];
    const cutTop = H * (1 - 16000 / NYQ);
    const axis = TICKS.map((k) => `<span style="top:${yOf(k * 1000)}px">${k}k</span>`).join('');
    const grid = TICKS.map((k) => `<div class="mg-grid" style="top:${yOf(k * 1000)}px"></div>`).join('');
    const rows = [
      [L('Formato', 'Format'), 'FLAC'], [L('Frecuencia', 'Sample rate'), dec('44.1') + ' kHz'], ['Bits', '16 bits'], ['Bitrate', f.bitrate],
      [L('Canales', 'Channels'), L('Estéreo', 'Stereo')], [L('Duración', 'Duration'), f.dur], [L('Tamaño', 'Size'), dec(f.size) + ' MB'], [L('Carátula', 'Artwork'), '600 × 600']
    ].map(([k, v]) => `<div class="mg-row"><span>${k}</span><span>${v}</span></div>`).join('');

    return `
    <div class="mg-file">
      <div class="mg-file__name"><div class="mg-title">${f.name}</div><div class="mg-sub">${f.name}.flac</div></div>
      <button type="button" class="mg-sbtn" tabindex="-1">${I.export}${L('Exportar PNG', 'Export PNG')}</button>
      <button type="button" class="mg-sbtn" data-mg="file" data-v="${isFake ? 'real' : 'fake'}">${I.plus}${L('Analizar otra…', 'Analyze another…')}</button>
    </div>
    <div class="mg-spec">
      <div class="mg-axis">${axis}</div>
      <div class="mg-plot">
        <div class="mg-img">
          <img src="${f.spec}" alt="${L('Espectrograma del archivo', 'Spectrogram of the file')}">
          ${grid}
          ${isFake ? `<div class="mg-cut" style="top:${cutTop.toFixed(1)}px"></div><div class="mg-cutlabel" style="top:${Math.max(2, cutTop - 20).toFixed(1)}px">${L('corte 16 kHz', 'cutoff 16 kHz')}</div>` : ''}
        </div>
        <div class="mg-time"><span>0:00</span><span>${f.mid}</span><span>${f.dur}</span></div>
      </div>
    </div>
    <div class="mg-cols">
      <div class="mg-left">
        <div class="mg-card">
          <div class="mg-verdict">${isFake ? I.warn() : I.seal()}<span>${isFake ? L('Viene de un archivo con pérdida', 'Comes from a lossy file') : L('Lossless real (probable)', 'Real lossless (likely)')}</span></div>
          <div class="mg-text">${isFake
            ? L('Corte abrupto en 16 kHz, lo típico de un MP3/AAC de 128 kbps convertido a FLAC. Que sea FLAC no lo hace lossless.', 'Sharp cutoff at 16 kHz, typical of a 128 kbps MP3/AAC converted to FLAC. Being FLAC doesn’t make it lossless.')
            : L('Tiene contenido hasta 21,8 kHz, sin el corte típico de la compresión con pérdida.', 'It has content up to 21.8 kHz, with no cutoff typical of lossy compression.')}</div>
          <div class="mg-hr"></div>
          <div class="mg-help">${L('Es una estimación a partir del espectro. Algunos AAC de alta tasa no cortan los agudos y no se pueden detectar así.', 'This is an estimate based on the spectrum. Some high-bitrate AAC files don’t cut the highs and can’t be detected this way.')}</div>
        </div>
        <div class="mg-card">
          <div class="mg-guidehead"><span>${L('Guía', 'Guide')}</span><span>${L('Guía completa', 'Full guide')}</span></div>
          <div class="mg-guidetitle">${L('Lossless (sin pérdida)', 'Lossless')}</div>
          <div class="mg-text">${L('Guarda el audio exactamente como salió del master. FLAC, ALAC, AIFF y WAV pueden serlo.', 'Stores the audio exactly as it came out of the master. FLAC, ALAC, AIFF and WAV can be lossless.')}</div>
          <div class="mg-why">${L('Es la mejor calidad posible. Ojo: que un archivo sea FLAC no garantiza que sea lossless de verdad. Si lo convirtieron desde un MP3, sigue sonando como el MP3.', 'It’s the best possible quality. Careful: a FLAC file isn’t guaranteed to be truly lossless. If it was converted from an MP3, it still sounds like the MP3.')}</div>
        </div>
      </div>
      <div class="mg-right">
        <div class="mg-card mg-card--rows">${rows}</div>
        <div class="mg-card mg-card--rows">
          <div class="mg-row"><span>Loudness</span><span>${dec(f.lufs)} LUFS</span></div>
          <div class="mg-row"><span>${L('Rango (LRA)', 'Range (LRA)')}</span><span>${dec(f.lra)} LU</span></div>
          <div class="mg-row"><span>True peak</span><span>${dec(f.tp)} dBTP</span></div>
        </div>
      </div>
    </div>`;
  }

  // ---------- Artwork (Carátulas) ----------
  // kind: ok | missing | large | nostore (WAV can't store artwork)
  const COVER_ROWS = [
    ['Ostra – Salt Lines', 'ok', '600 × 600'],
    ['Mirela Vos – Undertow (Extended Mix)', 'missing'],
    ['Kaiko – Paper Moon', 'ok', '500 × 500'],
    ['Dalt Vila – Sunday Ferry', 'large', '3000 × 3000'],
    ['Nuri Bassa – Hold the Room', 'ok', '1000 × 1000'],
    ['Tremor Club – 4AM Logic', 'missing'],
    ['Hélia – Vidro', 'ok', '600 × 600'],
    ['Sants Station – Bordeta', 'nostore'],
    ['Ferro & Sal – Mareas', 'ok', '800 × 800'],
    ['Low Season – Blue Hour (Dub)', 'large', '2400 × 2400'],
    ['Pell Mell – Glass Floor', 'ok', '600 × 600'],
    ['Arc Lamp – Night Bus', 'missing'],
    ['Corda – Two Rooms', 'ok', '600 × 600'],
    ['Vesper Unit – Field Notes', 'ok', '700 × 700'],
    ['Mira Calma – Low Tide', 'ok', '600 × 600'],
    ['Dune Office – Signal', 'ok', '600 × 600']
  ];

  function coversView(st, L) {
    const cv = { added: false, shrunk: false, busy: null, ...(st.covers || {}) };
    const rows = COVER_ROWS.map(([name, kind, size]) => {
      if (kind === 'missing' && cv.added) return [name, 'ok', '600 × 600', true];
      if (kind === 'large' && cv.shrunk) return [name, 'ok', '600 × 600', true];
      return [name, kind, size, false];
    });
    const missing = rows.filter((r) => r[1] === 'missing').length;
    const large = rows.filter((r) => r[1] === 'large').length;
    const fine = rows.filter((r) => r[1] === 'ok').length;

    const rowHtml = rows.map(([name, kind, size, fresh]) => {
      const busy = (cv.busy === 'add' && kind === 'missing') || (cv.busy === 'shrink' && kind === 'large');
      let icon, color, status;
      if (busy) { icon = I.convert('#8E8E93'); color = 'var(--muted)'; status = cv.busy === 'add' ? L('Buscando…', 'Searching…') : L('Achicando…', 'Shrinking…'); }
      else if (kind === 'nostore') { icon = I.minus; color = 'var(--muted)'; status = L('No guarda carátula', 'Can’t store artwork'); }
      else if (kind === 'missing') { icon = I.photo('#E0A030', 13, 11); color = 'var(--amber)'; status = L('Sin carátula', 'No artwork'); }
      else if (kind === 'large') { icon = I.warn(13); color = 'var(--amber)'; status = L(`${size} · muy grande`, `${size} · too large`); }
      else { icon = I.check; color = 'var(--green)'; status = size; }
      return `<div class="mg-lrow${fresh ? ' is-fresh' : ''}${busy ? ' is-busy' : ''}"><span class="mg-lrow__icon">${icon}</span><span class="mg-lrow__name">${esc(name)}</span><span class="mg-lrow__status" style="color:${color}">${status}</span></div>`;
    }).join('');

    const action = (count, icon, text, btn, act, primary) => `
      <div class="mg-action">
        ${icon(count > 0 ? '#E0A030' : '#8E8E93')}
        <span class="mg-action__text">${text}</span>
        <button type="button" class="mg-sbtn${primary && count > 0 ? ' is-primary' : ''}" data-mg="${act}" ${count === 0 || cv.busy ? 'disabled' : ''}>${btn}</button>
      </div>`;

    return `
    <div class="mg-file">
      <div class="mg-file__name"><div class="mg-title">USB techno</div><div class="mg-sub mg-sub--strong">${L(`${rows.length} temas · ${fine} con carátula bien`, `${rows.length} tracks · ${fine} with good artwork`)}</div></div>
      <button type="button" class="mg-sbtn" data-mg="covers-reset">${I.plus}${L('Revisar otra…', 'Check another…')}</button>
    </div>
    <div class="mg-actions">
      ${action(missing, (c) => I.photo(c), missing === 1 ? L('1 sin carátula', '1 without artwork') : L(`${missing} sin carátula`, `${missing} without artwork`), L('Buscar carátulas…', 'Find artwork…'), 'covers-add', true)}
      ${action(large, I.shrink, large === 1 ? L('1 muy grande', '1 too large') : L(`${large} muy grandes`, `${large} too large`), L('Achicar…', 'Shrink…'), 'covers-shrink', false)}
    </div>
    <div class="mg-list">${rowHtml}</div>
    <div class="mg-help">${L('1 tema está en un formato que no guarda bien la carátula (WAV, OGG u Opus). Si la necesitás, convertilo a AIFF o FLAC.', '1 track is in a format that doesn’t store artwork well (WAV, OGG or Opus). If you need it, convert it to AIFF or FLAC.')}</div>`;
  }

  // ---------- Convert (Convertir) ----------
  const CONV_FILES = [
    ['Ostra – Salt Lines.flac', 'good'],
    ['Mirela Vos – Undertow (Extended Mix).flac', 'good'],
    ['Tremor Club – 4AM Logic.flac', 'warning'],
    ['Nuri Bassa – Hold the Room.flac', 'good'],
    ['Corda – Two Rooms.flac', 'good'],
    ['Vesper Unit – Field Notes.wav', 'good']
  ];
  const FORMATS = [['aiff', 'AIFF', 'aiff'], ['wav', 'WAV', 'wav'], ['flac', 'FLAC', 'flac'], ['alac', 'ALAC', 'm4a'], ['mp3', 'MP3', 'mp3']];

  function convertView(st, L) {
    const c = { format: 'aiff', rate: 'orig', bits: 'orig', phase: 'idle', done: 0, cleared: false, ...(st.conv || {}) };
    const running = c.phase === 'running';
    const done = c.phase === 'done';
    const ext = (FORMATS.find((f) => f[0] === c.format) || FORMATS[0])[2];
    const n = CONV_FILES.length;
    const hasFiles = !done && !c.cleared;

    let left;
    if (!hasFiles && !done) {
      left = `
      <div class="mg-drop">
        ${I.convert('#8E8E93', 3.2)}
        <div class="mg-drop__title">${L('Soltá temas o carpetas acá', 'Drop tracks or folders here')}</div>
        <div class="mg-drop__sub">${L('FLAC a AIFF, WAV, ALAC, MP3…<br>Mantiene tags y portada. Se guarda al lado del original.', 'FLAC to AIFF, WAV, ALAC, MP3…<br>Keeps tags and artwork. Saved next to the original.')}</div>
        <button type="button" class="mg-sbtn" data-mg="conv-add">${L('Elegir archivos…', 'Choose files…')}</button>
      </div>`;
    } else {
      const list = done
        ? CONV_FILES.map(([name]) => `<div class="mg-lrow mg-lrow--24 is-fresh"><span class="mg-lrow__icon">${I.check}</span><span class="mg-lrow__name">${esc(name.replace(/\.\w+$/, '.' + ext))}</span></div>`).join('')
        : CONV_FILES.map(([name, grade], i) => {
            const badge = grade === 'warning' ? I.warn(13) : I.seal(13);
            const doneRow = running && i < c.done;
            const tail = grade === 'warning' ? `<span class="mg-lrow__status mg-lrow__status--auto" style="color:var(--amber)">${L('Falso lossless', 'Fake lossless')}</span>` : '';
            const x = running ? '' : `<span class="mg-x" aria-hidden="true">${I.xmark}</span>`;
            return `<div class="mg-lrow mg-lrow--24${doneRow ? ' is-dim' : ''}"><span class="mg-lrow__icon">${badge}</span><span class="mg-lrow__name">${esc(name)}</span>${tail}${x}</div>`;
          }).join('');
      left = `
      <div class="mg-conv-left">
        <div class="mg-conv-head">
          <span class="mg-stitle">${done ? L('Resultado', 'Result') : L(`${n} para convertir`, `${n} to convert`)}</span>
          <span class="mg-flex"></span>
          ${running ? '' : `<button type="button" class="mg-sbtn" data-mg="conv-add">${L('Agregar…', 'Add…')}</button>`}
          ${running || done ? '' : `<button type="button" class="mg-sbtn" data-mg="conv-clear">${L('Vaciar', 'Clear')}</button>`}
        </div>
        <div class="mg-list mg-list--pad">${list}</div>
        ${hasFiles ? `<div class="mg-help">${L('⚠ Algunos archivos no están en la calidad que dicen. Convertirlos no los mejora.', '⚠ Some files aren’t the quality they claim. Converting them won’t improve them.')}</div>` : ''}
        ${done ? `<div><button type="button" class="mg-sbtn" tabindex="-1">${I.folder}${L('Mostrar en Finder', 'Show in Finder')}</button></div>` : ''}
      </div>`;
    }

    const chip = (group, value, label, selected) =>
      `<button type="button" class="mg-fchip${selected ? ' is-on' : ''}" data-mg="conv-${group}" data-v="${value}" ${running ? 'disabled' : ''} aria-pressed="${selected}">${label}</button>`;
    const group = (title, chips) => `<div class="mg-ogroup"><div class="mg-ogroup__t">${title}</div><div class="mg-ogroup__c">${chips}</div></div>`;
    const old = c.format === 'aiff' && c.rate === 'r44' && c.bits === 'b16';

    let status;
    if (running) {
      status = `
        <div class="mg-progress"><div style="width:${Math.round((c.done / n) * 100)}%"></div></div>
        <div class="mg-runline"><span>${L(`Convirtiendo ${Math.min(c.done + 1, n)} de ${n}…`, `Converting ${Math.min(c.done + 1, n)} of ${n}…`)}</span><span class="mg-flex"></span><button type="button" class="mg-link" data-mg="conv-cancel">${L('Cancelar', 'Cancel')}</button></div>`;
    } else if (done) {
      status = `<div class="mg-help">${L(`Listo: ${n} archivos convertidos`, `Done: ${n} files converted`)}</div>`;
    } else {
      status = `<div class="mg-help">${c.format === 'wav'
        ? L('Se guarda al lado del original. WAV no guarda portada.', 'Saved next to the original. WAV doesn’t keep artwork.')
        : L('Archivos sueltos: al lado del original. Carpetas: en una carpeta nueva al lado. Con tags y portada; de 24 a 16 bits, con dither.', 'Single files: next to the original. Folders: in a new folder alongside. With tags and artwork; 24 to 16-bit with dither.')}</div>`;
    }

    const options = `
      <div class="mg-card mg-card--opts">
        ${group(L('Formato', 'Format'), FORMATS.map(([v, l]) => chip('format', v, l, c.format === v)).join(''))}
        ${group(L('Frecuencia', 'Sample rate'), [['orig', 'Original'], ['r44', L('44,1 kHz', '44.1 kHz')], ['r48', '48 kHz']].map(([v, l]) => chip('rate', v, l, c.rate === v)).join(''))}
        ${c.format === 'mp3' ? '' : group('Bits', [['orig', 'Original'], ['b16', L('16 bits', '16-bit')], ['b24', L('24 bits', '24-bit')]].map(([v, l]) => chip('bits', v, l, c.bits === v)).join(''))}
        <button type="button" class="mg-old${old ? ' is-on' : ''}" data-mg="conv-old" ${running ? 'disabled' : ''}>
          ${I.speaker(old ? '#B23730' : '#8E8E93')}
          <span class="mg-old__text"><b>${L('Para equipos viejos', 'For older gear')}</b><span>${L('AIFF · 16 bits · 44,1 kHz', 'AIFF · 16-bit · 44.1 kHz')}</span></span>
          ${old ? I.tick : ''}
        </button>
        <button type="button" class="mg-cbtn" data-mg="conv-run" ${running || !hasFiles ? 'disabled' : ''}>${L('Convertir', 'Convert')}</button>
        ${status}
      </div>`;

    return `<div class="mg-conv">${left}<div class="mg-conv-right">${options}</div></div>`;
  }

  // ---------- window ----------
  window.renderAppWindow = function (st = {}) {
    const en = st.lang !== 'es';
    const L = (es, e) => (en ? e : es);
    const dec = (s) => (en ? s : s.replace('.', ','));
    const tab = st.tab || 'analyze';

    const tabs = [
      ['analyze', (c) => I.analyze(c), L('Analizar', 'Analyze')],
      ['covers', (c) => I.photo(c), L('Carátulas', 'Artwork')],
      ['convert', (c) => I.convert(c), L('Convertir', 'Convert')]
    ].map(([id, icon, label]) => {
      const on = tab === id;
      return `<button type="button" role="tab" aria-selected="${on}" class="mg-tab${on ? ' is-on' : ''}" data-mg="tab" data-v="${id}">${icon(on ? '#B23730' : '#8E8E93')}${label}</button>`;
    }).join('');

    const body = tab === 'covers' ? coversView(st, L) : tab === 'convert' ? convertView(st, L) : analyzeView(st, L, dec);

    return `
<div class="mg mg--${tab}" lang="${en ? 'en' : 'es'}">
  <div class="mg-head">
    <div class="mg-logo">${I.logo}<span>MusicGeek</span></div>
    <div class="mg-spacer"></div>
    <div class="mg-tabs" role="tablist" aria-label="MusicGeek">${tabs}</div>
    <div class="mg-spacer"></div>
    <div class="mg-tools">
      <div class="mg-lang">
        <button type="button" class="${en ? '' : 'is-on'}" data-mg="lang" data-v="es" aria-pressed="${!en}" title="Español">ES</button>
        <button type="button" class="${en ? 'is-on' : ''}" data-mg="lang" data-v="en" aria-pressed="${en}" title="English">EN</button>
      </div>
      ${I.book}${I.help}
    </div>
  </div>
  <div class="mg-body" role="tabpanel">${body}</div>
  <div class="mg-hr"></div>
  <div class="mg-foot">
    <span>Developed by <b>Croscat Studio</b></span>
    <span class="mg-spacer"></span>
    <small>${L('Licencias', 'Licenses')}</small>
    <small>${st.version || 'v0.10'}</small>
  </div>
</div>`;
  };
})();
