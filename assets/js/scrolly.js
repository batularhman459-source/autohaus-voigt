/* Autohaus Voigt – Scroll-Story im Hero
   Phase 1: „AUTOHAUS“ / „VOIGT“ mit kleiner Bildkarte in der Mitte
   Phase 2: Wörter fliegen seitlich raus, die Karte wächst auf Vollbild
   Phase 3: Beim Weiterscrollen werden Einzelbilder abgespielt (außen → Details → Cockpit → außen) */
(function () {
  const section = document.querySelector('.scrolly');
  if (!section) return;

  const script = document.currentScript || document.querySelector('script[data-frames]');
  const FRAME_COUNT = parseInt(script.dataset.frames, 10);
  const PATH = script.dataset.path;
  const VERSION = script.dataset.version;

  const sticky = section.querySelector('.sc-sticky');
  const card = section.querySelector('.sc-card');
  const media = section.querySelector('.sc-media');
  const canvas = section.querySelector('.sc-canvas');
  const ctx = canvas.getContext('2d');
  const top = section.querySelector('.sc-top');
  const bottom = section.querySelector('.sc-bottom');
  const cue = section.querySelector('.sc-cue');
  const captions = Array.from(section.querySelectorAll('.sc-captions p'));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const EXPAND_END = 0.22;   // bis hierhin wächst die Karte
  const SCRUB_END = 0.97;    // bis hierhin laufen die Einzelbilder

  /* ---------- Einzelbilder laden (erst jedes 4., dann den Rest) ---------- */
  const frames = new Array(FRAME_COUNT);
  const src = (i) => PATH + String(i + 1).padStart(3, '0') + '.webp?v=' + VERSION;
  function load(i) {
    if (frames[i]) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { if (i === 0 || i === currentFrame) needsDraw = true; };
    img.src = src(i);
    frames[i] = img;
  }
  load(0);
  const order = [];
  for (let i = 0; i < FRAME_COUNT; i += 4) order.push(i);
  for (let i = 0; i < FRAME_COUNT; i++) if (i % 4) order.push(i);
  let li = 0;
  (function loadNext() {
    const batch = order.slice(li, li + 6); li += 6;
    batch.forEach(load);
    if (li < order.length) setTimeout(loadNext, 60);
  })();

  /* ---------- Maße ---------- */
  let vw = 0, vh = 0, cw = 0, ch = 0, s0 = 1, focusX = 0.5;
  function layout() {
    vw = sticky.clientWidth; vh = sticky.clientHeight;
    const mobile = vw < 700;
    if (mobile) { cw = vw * 0.86; ch = Math.min(cw * 1.12, vh * 0.5); focusX = 0.6; }
    else { cw = Math.min(vw * 0.56, vh * 0.62 * 16 / 9); ch = cw * 9 / 16; focusX = 0.5; }
    // so weit muss das Bild zu Beginn verkleinert sein, damit es die kleine Karte gerade füllt
    s0 = Math.max(cw / vw, ch / vh);
    sticky.style.setProperty('--cw', cw + 'px');
    sticky.style.setProperty('--ch', ch + 'px');
    sticky.style.setProperty('--fs', (mobile ? vw * 0.165 : cw / 5.3) + 'px');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    needsDraw = true;
  }

  /* ---------- Zeichnen ---------- */
  let currentFrame = 0, needsDraw = true;
  function draw() {
    let i = currentFrame;
    while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;
    const img = frames[i];
    if (!img || !img.complete || !img.naturalWidth) return;
    const W = canvas.width, H = canvas.height;
    const sc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * sc, h = img.naturalHeight * sc;
    ctx.drawImage(img, (W - w) * focusX, (H - h) / 2, w, h);
    canvas.style.opacity = 1;
  }

  /* ---------- Scroll → Zustand ---------- */
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let target = 0, current = 0;
  function progress() {
    const r = section.getBoundingClientRect();
    return clamp(-r.top / (section.offsetHeight - vh), 0, 1);
  }
  function apply(p) {
    const e = ease(clamp(p / EXPAND_END, 0, 1));
    // Karte wächst
    const ix = (vw - cw) / 2 * (1 - e), iy = (vh - ch) / 2 * (1 - e), r = 22 * (1 - e);
    card.style.clipPath = `inset(${iy}px ${ix}px round ${r}px)`;
    media.style.transform = `scale(${s0 + (1 - s0) * e})`;
    // Wörter fliegen seitlich raus
    top.style.transform = `translateX(${-e * 70}vw)`;
    bottom.style.transform = `translateX(${e * 70}vw)`;
    top.style.opacity = bottom.style.opacity = String(clamp(1 - e * 1.3, 0, 1));
    if (cue) cue.style.visibility = e > 0.05 ? 'hidden' : '';
    // Einzelbilder
    const sp = clamp((p - EXPAND_END) / (SCRUB_END - EXPAND_END), 0, 1);
    const f = Math.round(sp * (FRAME_COUNT - 1));
    if (f !== currentFrame) { currentFrame = f; needsDraw = true; }
    // Zeilen ein-/ausblenden
    captions.forEach((c) => c.classList.toggle('on', p >= +c.dataset.from && p < +c.dataset.to));
  }

  function tick() {
    target = progress();
    current = reduced ? target : current + (target - current) * 0.16;
    if (Math.abs(target - current) < 0.0005) current = target;
    apply(current);
    if (needsDraw) { draw(); needsDraw = false; }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => { layout(); apply(current); });
  layout();
  apply(0);
  requestAnimationFrame(tick);
})();
