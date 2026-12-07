/* Autohaus Voigt – Hero
   Start: Die Karte mit dem Video knallt rein (CSS-Animation nach dem Logo-Intro),
          darüber „AUTOHAUS“, darunter „VOIGT“.
   Scrollen: Die Wörter fliegen seitlich raus, die Karte wächst auf Vollbild,
             danach geht die Seite normal weiter. Das Video läuft dabei einfach weiter. */
(function () {
  const section = document.querySelector('.scrolly');
  if (!section) return;

  const sticky = section.querySelector('.sc-sticky');
  const card = section.querySelector('.sc-card');
  const media = section.querySelector('.sc-media');
  const top = section.querySelector('.sc-top');
  const bottom = section.querySelector('.sc-bottom');
  const cue = section.querySelector('.sc-cue');
  const video = section.querySelector('.sc-video');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Maße ---------- */
  let vw = 0, vh = 0, cw = 0, ch = 0, s0 = 1;
  function layout() {
    vw = sticky.clientWidth; vh = sticky.clientHeight;
    const mobile = vw < 700;
    if (mobile) { cw = vw * 0.86; ch = Math.min(cw * 1.12, vh * 0.5); }
    else { cw = Math.min(vw * 0.56, vh * 0.62 * 16 / 9); ch = cw * 9 / 16; }
    // so weit muss das Video zu Beginn verkleinert sein, damit es die kleine Karte gerade füllt
    s0 = Math.max(cw / vw, ch / vh);
    sticky.style.setProperty('--cw', cw + 'px');
    sticky.style.setProperty('--ch', ch + 'px');
    sticky.style.setProperty('--fs', (mobile ? vw * 0.165 : cw / 5.3) + 'px');
    if (video) video.style.objectPosition = mobile ? '62% 50%' : '50% 50%';
  }

  /* ---------- Scroll → Karte wächst ---------- */
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let target = 0, current = 0;
  function progress() {
    const r = section.getBoundingClientRect();
    return clamp(-r.top / (section.offsetHeight - vh), 0, 1);
  }
  function apply(p) {
    const e = ease(clamp(p / 0.85, 0, 1));
    const ix = (vw - cw) / 2 * (1 - e), iy = (vh - ch) / 2 * (1 - e), r = 22 * (1 - e);
    card.style.clipPath = `inset(${iy}px ${ix}px round ${r}px)`;
    media.style.transform = `scale(${s0 + (1 - s0) * e})`;
    top.style.transform = `translateX(${-e * 70}vw)`;
    bottom.style.transform = `translateX(${e * 70}vw)`;
    top.style.opacity = bottom.style.opacity = String(clamp(1 - e * 1.3, 0, 1));
    if (cue) cue.style.visibility = e > 0.05 ? 'hidden' : '';
  }
  function tick() {
    target = progress();
    current = reduced ? target : current + (target - current) * 0.16;
    if (Math.abs(target - current) < 0.0005) current = target;
    apply(current);
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => { layout(); apply(current); });
  layout();
  apply(0);
  requestAnimationFrame(tick);

  // Video sicher starten (manche Browser brauchen einen Anstoß)
  if (video) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
})();
