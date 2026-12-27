/* Autohaus Voigt – Fahrzeug-Wand und Detailansicht
   Hover:  Auto dreht sich zur anderen Seite, Schild mit Name und Preis
   Ziehen: jede Reihe läuft für sich endlos seitlich
   Klick:  Auto fliegt aus der Wand und wird groß, Info-Spalte fährt herein

   Fahrzeuge und Bildnamen: assets/js/cars.js */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VEHICLES = (window.VOIGT_CARS || []).map((c) => ({
    ...c,
    image: 'assets/img/cars/' + c.id + '/front.webp',
    side: 'assets/img/cars/' + c.id + '/side.webp',
    photos: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => 'assets/img/cars/' + c.id + '/' + n + '.webp'),
    alt: c.name + ', ' + c.color
  }));
  if (!VEHICLES.length) return;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  /* Zwei Bilder übereinander: normal und gedreht */
  function carImage(src, cls, alt) {
    const img = el('img', cls);
    img.src = src; img.alt = alt || ''; img.width = 1120; img.height = 600;
    img.draggable = false; img.decoding = 'async';
    return img;
  }
  function carFigure(v) {
    const fig = el('span', 'car-fig');
    fig.append(carImage(v.image, 'car-front'), carImage(v.side, 'car-side'));
    return fig;
  }

  /* ---------------------------------------------------------------- 1. WAND */
  const rowsEl = document.getElementById('wall-rows');
  if (rowsEl) {
    const wall = rowsEl.closest('.wall');
    const tag = document.getElementById('wall-tag');
    /* Jedes Auto einmal; nur die letzte Reihe wird bei Bedarf von vorne aufgefüllt */
    const size = window.innerWidth <= 700 ? 4 : 5;
    const ORDER = [];
    for (let i = 0; i < VEHICLES.length; i += size) ORDER.push(Array.from({ length: size }, (_, k) => (i + k) % VEHICLES.length));
    const mod = (a, n) => ((a % n) + n) % n;
    const mouse = { x: -1, y: -1 };
    let hovered = null, press = null;

    const rows = ORDER.map((order) => {
      const node = el('div', 'wall-row'), track = el('div', 'wall-track');
      const row = { node, track, count: order.length, off: 0, target: 0, v: 0, pitch: 1, raf: 0, time: 0 };
      for (let copy = 0; copy < 2; copy++) {
        order.forEach((idx, i) => {
          const v = VEHICLES[idx], btn = el('button', 'wall-car');
          btn.type = 'button';
          btn.dataset.id = v.id; btn.dataset.pos = i;
          if (copy) { btn.tabIndex = -1; btn.setAttribute('aria-hidden', 'true'); }
          else btn.setAttribute('aria-label', v.name + ', ' + v.price + ', ansehen');
          btn.append(carFigure(v), el('span', 'wall-name', v.name));
          track.append(btn);
        });
      }
      node.append(track); rowsEl.append(node);
      return row;
    });
    const rowOf = (node) => rows.find((r) => r.node === node.closest('.wall-row'));

    const draw = (r) => { r.track.style.transform = 'translate3d(' + (-mod(r.off, r.count * r.pitch)).toFixed(2) + 'px,0,0)'; };
    function measure() {
      rows.forEach((r) => {
        const pitch = r.track.firstElementChild.getBoundingClientRect().width || 1;
        r.off = r.target = Math.round(r.target / r.pitch) * pitch;
        r.pitch = pitch; r.v = 0; draw(r);
      });
      setHover(null);
    }

    function setHover(btn) {
      if (hovered === btn) return;
      if (hovered) hovered.classList.remove('is-turned');
      hovered = btn;
      if (tag) tag.hidden = !btn;
      if (!btn) return;
      btn.classList.add('is-turned');
      const v = VEHICLES.find((x) => x.id === btn.dataset.id);
      tag.children[0].textContent = v.name; tag.children[1].textContent = v.price;
      const c = btn.getBoundingClientRect(), w = wall.getBoundingClientRect();
      const x = c.left - w.left + c.width * 0.5;
      tag.style.left = Math.min(x, w.width - tag.offsetWidth - 12) + 'px';
      tag.style.top = (c.top - w.top + c.height * 0.82) + 'px';
    }
    /* Nach Bewegung prüfen, welches Auto jetzt unter der Maus liegt */
    function rehover() {
      if (mouse.x < 0 || press) return;
      const under = document.elementFromPoint(mouse.x, mouse.y);
      setHover(under ? under.closest('.wall-car') : null);
    }

    /* Reihe federt auf die nächste ganze Position */
    function settle(r, target) {
      r.target = target;
      if (reduced) { r.off = target; r.v = 0; draw(r); return; }
      cancelAnimationFrame(r.raf); r.time = performance.now();
      const step = (now) => {
        const dt = Math.min(0.032, (now - r.time) / 1000); r.time = now;
        r.v += ((r.target - r.off) * 90 - r.v * 18) * dt;
        r.off += r.v * dt;
        if (Math.abs(r.target - r.off) < 0.4 && Math.abs(r.v) < 6) { r.off = r.target; r.v = 0; draw(r); rehover(); return; }
        draw(r); r.raf = requestAnimationFrame(step);
      };
      r.raf = requestAnimationFrame(step);
    }
    const snap = (r, x) => settle(r, Math.round(x / r.pitch) * r.pitch);

    rowsEl.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.wall-car');
      if (!btn || e.button !== 0 || !e.isPrimary) return;
      const r = rowOf(btn);
      cancelAnimationFrame(r.raf);
      press = { r, btn, id: e.pointerId, x: e.clientX, last: e.clientX, time: e.timeStamp, moved: false, v: 0 };
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; }
      if (!press || e.pointerId !== press.id) return;
      if (!press.moved && Math.abs(e.clientX - press.x) > 6) {
        press.moved = true; setHover(null); wall.classList.add('is-dragging');
      }
      if (!press.moved) return;
      const dx = e.clientX - press.last, dt = Math.max(1, e.timeStamp - press.time);
      press.v = press.v * 0.5 + (-dx / dt * 1000) * 0.5;
      press.last = e.clientX; press.time = e.timeStamp;
      press.r.off -= dx; draw(press.r);
    });
    let dragged = false;
    function release(e, cancelled) {
      if (!press || e.pointerId !== press.id) return;
      const p = press; press = null;
      wall.classList.remove('is-dragging');
      dragged = p.moved || cancelled;
      if (!p.moved) { snap(p.r, p.r.off); return; }
      const v = e.timeStamp - p.time > 90 ? 0 : Math.max(-3500, Math.min(3500, p.v));
      p.r.v = v; snap(p.r, p.r.off + v * 0.22);
    }
    window.addEventListener('pointerup', (e) => release(e, false));
    window.addEventListener('pointercancel', (e) => release(e, true));
    rowsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.wall-car');
      if (!btn || (dragged && e.detail)) return;
      const turned = btn.classList.contains('is-turned');
      setHover(null);
      openDetail(btn.dataset.id, btn, turned);
    });
    /* Trackpad: seitliches Wischen bewegt die Reihe */
    let wheelTimer;
    rowsEl.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const row = e.target.closest('.wall-row'); if (!row) return;
      e.preventDefault();
      const r = rowOf(row); cancelAnimationFrame(r.raf);
      setHover(null); r.off += e.deltaX; draw(r);
      clearTimeout(wheelTimer); wheelTimer = setTimeout(() => snap(r, r.off), 120);
    }, { passive: false });

    rowsEl.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || press) return;
      setHover(e.target.closest('.wall-car'));
    });
    rowsEl.addEventListener('pointerleave', () => { if (!press) setHover(null); });
    /* Tastatur: fokussiertes Auto ins Bild holen */
    rowsEl.addEventListener('focusin', (e) => {
      const btn = e.target.closest('.wall-car');
      if (!btn || !btn.matches(':focus-visible')) return;
      const r = rowOf(btn), i = +btn.dataset.pos, visible = Math.round(r.node.clientWidth / r.pitch);
      const col = mod(i - Math.round(r.target / r.pitch), r.count);
      if (col >= visible) { r.off = r.target = r.target + (col - visible + 1) * r.pitch; draw(r); }
      setHover(btn);
    });
    rowsEl.addEventListener('focusout', (e) => { if (hovered && hovered === e.target.closest('.wall-car')) setHover(null); });

    measure();
    window.addEventListener('resize', measure);
  }

  /* ------------------------------------------------------- 2. FAHRZEUGKARTEN */
  document.querySelectorAll('[data-showcase-open]').forEach((card) => {
    const v = VEHICLES.find((x) => x.id === card.dataset.showcaseOpen), box = card.querySelector('.car-img');
    if (!v || !box) return;
    box.replaceChildren(carFigure(v));
    box.querySelector('.car-front').alt = v.alt;
    card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') card.classList.add('is-turned'); });
    card.addEventListener('pointerleave', () => card.classList.remove('is-turned'));
    card.addEventListener('click', (e) => { e.preventDefault(); openDetail(v.id, card, card.classList.contains('is-turned')); });
  });

  /* --------------------------------------------------------- 3. DETAILANSICHT */
  const view = el('div', 'pv');
  view.id = 'showcase-detail'; view.hidden = true;
  view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-labelledby', 'pv-name');
  view.innerHTML = `
    <div class="pv-stage">
      <div class="pv-figure"></div>
      <img class="pv-photo" alt="" hidden>
      <div class="pv-tools">
        <button type="button" data-pv="prev" aria-label="Vorheriges Fahrzeug">←</button>
        <button type="button" data-pv="turn">Drehen</button>
        <button type="button" data-pv="next" aria-label="Nächstes Fahrzeug">→</button>
      </div>
    </div>
    <aside class="pv-panel">
      <div class="pv-top">
        <p><button type="button" data-pv="close">Bestand</button> / <span data-f="name"></span></p>
        <button type="button" data-pv="close" class="pv-close">Schließen</button>
      </div>
      <h2 class="pv-name" id="pv-name" data-f="name"></h2>
      <p class="pv-price" data-f="price"></p>
      <a class="pv-cta" data-pv="cta" href="index.html#besuch">Probefahrt anfragen</a>
      <p class="pv-hint" data-hint hidden></p>
      <div class="pv-photos" data-photos aria-label="Fotos"></div>
      <div class="pv-sections">
        <details><summary><span>I.</span>Ausstattung</summary><ul data-equipment></ul></details>
        <details><summary><span>II.</span>Technische Daten</summary><dl data-specs></dl></details>
        <details><summary><span>III.</span>Finanzierung</summary><p>Finanzierung möglich. Laufzeit und Anzahlung nach Ihrem Wunsch – wir rechnen Ihnen gern ein Angebot aus.</p></details>
        <details><summary><span>IV.</span>Garantie &amp; Zulassung</summary><p>Auf Wunsch mit Gebrauchtwagengarantie. Wir melden an – Sie fahren los. [PRÜFEN]</p></details>
      </div>
      <ul class="pv-notes" data-notes></ul>
    </aside>`;
  document.body.append(view);
  const $ = (s) => view.querySelector(s);
  const figure = $('.pv-figure'), panel = $('.pv-panel');
  let state = null; /* { index, source, closing } */

  /* Foto groß auf der Bühne; null zeigt wieder das freigestellte Auto */
  function showPhoto(src) {
    const img = $('.pv-photo');
    if (src) { img.src = src; img.alt = 'Foto: ' + VEHICLES[state.index].name; }
    img.hidden = !src;
    view.querySelectorAll('[data-pv="photo"]').forEach((b) => b.setAttribute('aria-pressed', String(!!src && b.dataset.src === src)));
  }

  function fill(index, turned) {
    const v = VEHICLES[index];
    view.querySelectorAll('[data-f]').forEach((n) => { n.textContent = v[n.dataset.f]; });
    $('[data-specs]').replaceChildren(...[['Erstzulassung', v.first], ['Kilometerstand', v.km], ['Leistung', v.power], ['Hubraum', v.engine], ['Kraftstoff', v.fuel],
      ['Getriebe', v.gear], ['Karosserie', v.type], ['Farbe', v.color], ['HU bis', v.hu], ['Schadstoffklasse', v.norm], ['Fahrzeughalter', v.owners]]
      .filter(([, t]) => t).flatMap(([k, t]) => [el('dt', '', k), el('dd', '', t)]));
    $('[data-equipment]').replaceChildren(...v.equipment.map((t) => el('li', '', t)));
    $('[data-notes]').replaceChildren(...[v.type, 'EZ ' + v.first, v.km, v.power.split(' / ')[0] + ' · ' + v.fuel].map((t) => el('li', '', t)));
    $('[data-hint]').textContent = v.hint || ''; $('[data-hint]').hidden = !v.hint;
    $('[data-photos]').replaceChildren(...v.photos.map((src, i) => {
      const b = el('button'), img = el('img');
      b.type = 'button'; b.dataset.pv = 'photo'; b.dataset.src = src; b.setAttribute('aria-label', 'Foto ' + (i + 1) + ' groß zeigen');
      img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      b.append(img); return b;
    }));
    showPhoto(null);
    view.querySelectorAll('details').forEach((d, i) => { d.open = i === 0; });
    figure.replaceChildren(carFigure(v));
    figure.querySelector('.car-front').alt = v.alt;
    figure.classList.toggle('is-turned', turned);
    panel.scrollTop = 0;
  }

  const EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const sourceFig = () => state && state.source && state.source.querySelector('.car-fig');
  /* Lage des Autos in der Wand, umgerechnet auf die große Darstellung */
  function flight() {
    const from = sourceFig(); if (!from) return null;
    const a = from.getBoundingClientRect(), b = figure.getBoundingClientRect();
    if (a.bottom < 0 || a.top > innerHeight || !b.width) return null;
    return 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ')';
  }
  const behind = () => [...document.body.children].filter((n) => n !== view && n.tagName !== 'SCRIPT');

  function openDetail(id, source, turned) {
    if (state) return;
    state = { index: Math.max(0, VEHICLES.findIndex((v) => v.id === id)), source, closing: false };
    fill(state.index, !!turned);
    view.hidden = false;
    document.documentElement.classList.add('pv-lock');
    behind().forEach((n) => { n.inert = true; });
    const start = reduced ? null : flight();
    if (start) {
      sourceFig().style.visibility = 'hidden';
      figure.animate([{ transform: start }, { transform: 'none' }], { duration: 750, easing: EASE });
    }
    void view.offsetWidth;
    view.classList.add('is-open');
    $('.pv-close').focus({ preventScroll: true });
    history.pushState({ pv: true }, '');
  }

  function finish(done) {
    const f = sourceFig(); if (f) f.style.visibility = '';
    view.hidden = true;
    document.documentElement.classList.remove('pv-lock');
    behind().forEach((n) => { n.inert = false; });
    const source = state.source; state = null;
    if (source && !done) source.focus({ preventScroll: true });
    if (done) done();
  }
  function closeDetail(done) {
    if (!state || state.closing) return;
    state.closing = true;
    showPhoto(null);
    view.classList.remove('is-open');
    if (reduced) { finish(done); return; }
    const end = done ? null : flight();
    if (end) figure.animate([{ transform: 'none' }, { transform: end }], { duration: 520, easing: EASE, fill: 'forwards' })
      .finished.then((a) => { finish(done); a.cancel(); });
    else setTimeout(() => finish(done), 320);
  }
  /* „Zurück“ (Browser oder Handy-Geste) schließt die Ansicht */
  const requestClose = () => { if (state && !state.closing) { if (history.state && history.state.pv) history.back(); else closeDetail(); } };
  window.addEventListener('popstate', () => closeDetail());
  if (history.state && history.state.pv) history.replaceState(null, '');

  function go(dir) {
    if (!state || state.closing) return;
    const f = sourceFig(); if (f) f.style.visibility = '';
    state.source = null;
    state.index = (state.index + dir + VEHICLES.length) % VEHICLES.length;
    fill(state.index, false);
    if (!reduced) figure.animate([{ transform: 'translateX(' + dir * 14 + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: EASE });
  }

  view.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pv]'); if (!btn) return;
    const act = btn.dataset.pv;
    if (act === 'close') requestClose();
    else if (act === 'turn') { if ($('.pv-photo').hidden) figure.classList.toggle('is-turned'); else showPhoto(null); }
    else if (act === 'photo') showPhoto(btn.getAttribute('aria-pressed') === 'true' ? null : btn.dataset.src);
    else if (act === 'prev') go(-1);
    else if (act === 'next') go(1);
    else if (act === 'cta') {
      const target = document.getElementById('besuch');
      if (!target) return; /* fahrzeuge.html: normaler Link zur Startseite */
      e.preventDefault();
      history.replaceState(null, '');
      closeDetail(() => target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }));
    }
  });
  document.addEventListener('keydown', (e) => {
    if (!state) return;
    if (e.key === 'Escape') { e.preventDefault(); requestClose(); }
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });
})();
