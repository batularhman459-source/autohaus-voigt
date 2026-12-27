/* Autohaus Voigt – Interaktive Fahrzeug-Showcase-Sektion */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VEHICLES = [
    {
      id: 'golf',
      name: 'Volkswagen Golf',
      variant: '1.5 TSI',
      category: 'Kompakt',
      year: '2021',
      power: '130 PS / 96 kW',
      drivetrain: 'Benzin · Frontantrieb',
      transmission: 'Schaltgetriebe',
      mileage: '48.200 km',
      price: '[PREIS] €',
      rate: 'ab [RATE] €/Monat',
      availability: 'Sofort verfügbar',
      color: 'Mondsteingrau Metallic',
      image: 'assets/img/cars/vw-golf.webp',
      alt: 'Volkswagen Golf 1.5 TSI in Mondsteingrau Metallic – Studioansicht',
      note: 'Neu im Bestand. Technisch geprüft, gepflegtes Nichtraucherfahrzeug mit lückenloser Historie.'
    },
    {
      id: 'bmw-320d',
      name: 'BMW 320d Touring',
      variant: 'Automatik',
      category: 'Kombi',
      year: '2020',
      power: '190 PS / 140 kW',
      drivetrain: 'Diesel · Heckantrieb',
      transmission: '8-Gang Automatik',
      mileage: '76.500 km',
      price: '[PREIS] €',
      rate: 'ab [RATE] €/Monat',
      availability: 'Sofort verfügbar',
      color: 'Tiefseeblau Metallic',
      image: 'assets/img/cars/bmw-320d.webp',
      alt: 'BMW 320d Touring in Tiefseeblau Metallic – Studioansicht',
      note: 'Top-Zustand. Langstreckenfahrzeug mit großzügigem Laderaum und präziser Automatik.'
    },
    {
      id: 'octavia',
      name: 'Škoda Octavia Combi',
      variant: '2.0 TDI',
      category: 'Kombi',
      year: '2021',
      power: '150 PS / 110 kW',
      drivetrain: 'Diesel · Frontantrieb',
      transmission: 'Schaltgetriebe',
      mileage: '61.000 km',
      price: '[PREIS] €',
      rate: 'ab [RATE] €/Monat',
      availability: 'Sofort verfügbar',
      color: 'Graphitgrau Metallic',
      image: 'assets/img/cars/skoda-octavia.webp',
      alt: 'Škoda Octavia Combi 2.0 TDI in Graphitgrau Metallic – Studioansicht',
      note: 'Scheckheftgepflegt. Souveräner Alltagsbegleiter mit viel Platz und geringem Verbrauch.'
    },
    {
      id: 'corsa',
      name: 'Opel Corsa',
      variant: '1.2',
      category: 'Kleinwagen',
      year: '2022',
      power: '100 PS / 74 kW',
      drivetrain: 'Benzin · Frontantrieb',
      transmission: 'Schaltgetriebe',
      mileage: '22.900 km',
      price: '[PREIS] €',
      rate: 'ab [RATE] €/Monat',
      availability: 'Sofort verfügbar',
      color: 'Champagnergrau Metallic',
      image: 'assets/img/cars/opel-corsa.webp',
      alt: 'Opel Corsa 1.2 in Champagnergrau Metallic mit schwarzem Dach – Studioansicht',
      note: 'Wendig, modern und sparsam. Geringe Laufleistung, ideal für Stadt und Pendelstrecke.'
    },
    {
      id: 'a180',
      name: 'Mercedes-Benz A 180',
      variant: 'Automatik',
      category: 'Kompakt',
      year: '2019',
      power: '136 PS / 100 kW',
      drivetrain: 'Benzin · Frontantrieb',
      transmission: '7G-DCT Automatik',
      mileage: '68.400 km',
      price: '[PREIS] €',
      rate: 'ab [RATE] €/Monat',
      availability: 'Sofort verfügbar',
      color: 'Obsidianschwarz Metallic',
      image: 'assets/img/cars/mercedes-a180.webp',
      alt: 'Mercedes-Benz A 180 in Obsidianschwarz Metallic – Studioansicht',
      note: 'Zeitloses Design mit hohem Fahrkomfort und durchdachter Serienausstattung.'
    },
    {
      id: 'yaris',
      name: 'Toyota Yaris Hybrid',
      variant: 'Automatik',
      category: 'Kleinwagen',
      year: '2022',
      power: '116 PS / 85 kW',
      drivetrain: 'Vollhybrid · Frontantrieb',
      transmission: 'e-CVT Automatik',
      mileage: '31.700 km',
      price: '[PREIS] €',
      rate: 'ab [RATE] €/Monat',
      availability: 'Sofort verfügbar',
      color: 'Waldgrün Metallic',
      image: 'assets/img/cars/toyota-yaris.webp',
      alt: 'Toyota Yaris Hybrid in Waldgrün Metallic – Studioansicht',
      note: 'Effizienter Vollhybrid mit entspannter Automatik und zuverlässiger Großserientechnik.'
    }
  ];

  const getVehicleById = (id) => VEHICLES.find((v) => v.id === id) || VEHICLES[0];

  /* ----------------------------------------------------------------
     1. INTERAKTIVES PAN & HOVER FAHRZEUG-GRID (nur wenn vorhanden)
     ---------------------------------------------------------------- */
  const stage = document.getElementById('showcase-stage');
  const canvas = document.getElementById('showcase-canvas');

  if (stage && canvas) {
    /* 8 Spalten × 4 Reihen = 32 freigestellte Studiofahrzeuge, versetzt angeordnet */
    const COLS = 8;
    const ROWS = 4;
    const PATTERN = [
      [0, 1, 2, 3, 4, 5, 0, 1],
      [3, 4, 5, 0, 1, 2, 3, 4],
      [2, 5, 1, 4, 0, 3, 2, 5],
      [4, 0, 3, 2, 5, 1, 4, 0]
    ];

    const frag = document.createDocumentFragment();
    for (let r = 0; r < ROWS; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'showcase-row' + (r % 2 === 1 ? ' is-offset' : '');
      for (let c = 0; c < COLS; c++) {
        const v = VEHICLES[PATTERN[r][c]];
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'showcase-tile';
        tile.dataset.vehicleId = v.id;
        tile.setAttribute('aria-label', v.name + ' ' + v.variant + ' im Detail ansehen');

        const inner = document.createElement('span');
        inner.className = 'showcase-tile-inner';

        const img = document.createElement('img');
        img.src = v.image;
        img.alt = v.alt;
        img.draggable = false;
        img.loading = r === 0 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', () => {
          tile.classList.add('img-fallback');
        });

        inner.appendChild(img);
        tile.appendChild(inner);
        rowEl.appendChild(tile);
      }
      frag.appendChild(rowEl);
    }
    canvas.appendChild(frag);

    /* Sanfte Hover-Drehung pro Fahrzeug */
    const tileStates = new WeakMap();
    let activeTile = null;
    let tiltRaf = null;

    function getState(tile) {
      let s = tileStates.get(tile);
      if (!s) {
        s = { tx: 0, ty: 0, x: 0, y: 0, hovered: false };
        tileStates.set(tile, s);
      }
      return s;
    }

    const activeTiles = new Set();
    function tickTilt() {
      let keepRunning = false;
      activeTiles.forEach((tile) => {
        const s = getState(tile);
        s.x += (s.tx - s.x) * 0.14;
        s.y += (s.ty - s.y) * 0.14;
        const inner = tile.firstElementChild;
        if (inner) {
          const rotY = s.x * (reduced ? 0 : 18);
          const rotX = -s.y * (reduced ? 0 : 6);
          const shiftX = s.x * (reduced ? 0 : 8);
          const scale = s.hovered ? (reduced ? 1.02 : 1.09) : 1;
          inner.style.transform =
            'perspective(880px) rotateY(' + rotY.toFixed(2) + 'deg) rotateX(' + rotX.toFixed(2) +
            'deg) translate3d(' + shiftX.toFixed(2) + 'px, ' + (s.hovered ? -4 : 0) + 'px, 0) scale(' + scale + ')';
        }
        if (
          Math.abs(s.tx - s.x) > 0.004 ||
          Math.abs(s.ty - s.y) > 0.004 ||
          s.hovered
        ) {
          keepRunning = true;
        } else {
          if (inner) inner.style.transform = '';
          tile.classList.remove('is-hovered');
          activeTiles.delete(tile);
        }
      });
      if (keepRunning) {
        tiltRaf = requestAnimationFrame(tickTilt);
      } else {
        tiltRaf = null;
      }
    }

    function ensureTiltLoop() {
      if (!tiltRaf) tiltRaf = requestAnimationFrame(tickTilt);
    }

    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || dragging) return;
      const tile = e.target.closest('.showcase-tile');
      if (tile !== activeTile) {
        if (activeTile) {
          const prev = getState(activeTile);
          prev.hovered = false;
          prev.tx = 0;
          prev.ty = 0;
        }
        activeTile = tile;
        if (tile) {
          tile.classList.add('is-hovered');
          getState(tile).hovered = true;
          activeTiles.add(tile);
        }
      }
      if (tile) {
        const rect = tile.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
        const s = getState(tile);
        s.tx = nx;
        s.ty = ny;
        ensureTiltLoop();
      }
    });

    canvas.addEventListener('pointerleave', () => {
      if (activeTile) {
        const prev = getState(activeTile);
        prev.hovered = false;
        prev.tx = 0;
        prev.ty = 0;
        activeTile = null;
        ensureTiltLoop();
      }
    });

    /* Freies 2D Drag & Pan mit natürlichem Momentum / Trägheit */
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let minX = 0;
    let maxX = 0;
    let minY = 0;
    let maxY = 0;
    let dragging = false;
    let movedDist = 0;
    let startPointerX = 0;
    let startPointerY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastMoveTime = 0;
    let downTile = null;
    let panRaf = null;
    let suppressClickUntil = 0;

    function applyTransform() {
      canvas.style.transform = 'translate3d(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px, 0)';
    }

    function computeBounds(recenter) {
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const cw = canvas.scrollWidth;
      const ch = canvas.scrollHeight;
      if (cw > sw) {
        minX = sw - cw;
        maxX = 0;
      } else {
        minX = maxX = (sw - cw) / 2;
      }
      if (ch > sh) {
        minY = sh - ch;
        maxY = 0;
      } else {
        minY = maxY = (sh - ch) / 2;
      }
      if (recenter) {
        x = (minX + maxX) / 2;
        y = (minY + maxY) / 2;
      } else {
        x = Math.max(minX, Math.min(maxX, x));
        y = Math.max(minY, Math.min(maxY, y));
      }
      applyTransform();
    }

    function stopMomentum() {
      if (panRaf) {
        cancelAnimationFrame(panRaf);
        panRaf = null;
      }
    }

    function startMomentum() {
      stopMomentum();
      if (reduced) {
        x = Math.max(minX, Math.min(maxX, x));
        y = Math.max(minY, Math.min(maxY, y));
        applyTransform();
        return;
      }
      function step() {
        x += vx;
        y += vy;
        vx *= 0.92;
        vy *= 0.92;

        /* Sanftes Abfedern an den Rändern */
        if (x < minX) { x += (minX - x) * 0.22; vx *= 0.55; }
        else if (x > maxX) { x += (maxX - x) * 0.22; vx *= 0.55; }
        if (y < minY) { y += (minY - y) * 0.22; vy *= 0.55; }
        else if (y > maxY) { y += (maxY - y) * 0.22; vy *= 0.55; }

        applyTransform();

        const settledX = Math.abs(vx) < 0.08 && x >= minX - 0.5 && x <= maxX + 0.5;
        const settledY = Math.abs(vy) < 0.08 && y >= minY - 0.5 && y <= maxY + 0.5;
        if (settledX && settledY) {
          x = Math.max(minX, Math.min(maxX, x));
          y = Math.max(minY, Math.min(maxY, y));
          applyTransform();
          panRaf = null;
        } else {
          panRaf = requestAnimationFrame(step);
        }
      }
      panRaf = requestAnimationFrame(step);
    }

    function rubberBand(val, min, max) {
      if (val < min) return min - (min - val) * 0.26;
      if (val > max) return max + (val - max) * 0.26;
      return val;
    }

    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      stopMomentum();
      dragging = true;
      movedDist = 0;
      vx = 0;
      vy = 0;
      startPointerX = lastPointerX = e.clientX;
      startPointerY = lastPointerY = e.clientY;
      lastMoveTime = performance.now();
      downTile = e.target.closest('.showcase-tile');
      stage.classList.add('is-dragging');
      if (activeTile) {
        const s = getState(activeTile);
        s.hovered = false;
        s.tx = 0;
        s.ty = 0;
        activeTile = null;
        ensureTiltLoop();
      }
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      const now = performance.now();
      const dt = Math.max(8, now - lastMoveTime);

      movedDist = Math.hypot(e.clientX - startPointerX, e.clientY - startPointerY);
      x = rubberBand(x + dx, minX, maxX);
      y = rubberBand(y + dy, minY, maxY);
      applyTransform();

      /* Geschmeidiger Geschwindigkeitsdurchschnitt für natürlichen Nachlauf */
      const instVx = (dx / dt) * 16;
      const instVy = (dy / dt) * 16;
      vx = vx * 0.45 + instVx * 0.55;
      vy = vy * 0.45 + instVy * 0.55;

      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      lastMoveTime = now;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (stage.releasePointerCapture && e && e.pointerId !== undefined) {
        try { stage.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      if (movedDist < 7) {
        if (downTile && downTile.dataset.vehicleId) {
          suppressClickUntil = performance.now() + 260;
          openDetail(downTile.dataset.vehicleId);
        }
        x = Math.max(minX, Math.min(maxX, x));
        y = Math.max(minY, Math.min(maxY, y));
        applyTransform();
      } else {
        suppressClickUntil = performance.now() + 260;
        if (performance.now() - lastMoveTime > 90) {
          vx = 0;
          vy = 0;
        }
        vx = Math.max(-34, Math.min(34, vx));
        vy = Math.max(-34, Math.min(34, vy));
        startMomentum();
      }
      downTile = null;
    }

    stage.addEventListener('pointerup', endDrag);
    /* Browser übernimmt die Geste (Seite scrollt): nicht als Klick werten */
    stage.addEventListener('pointercancel', (e) => { downTile = null; endDrag(e); });

    /* Tastatur- & Direktklick-Unterstützung */
    canvas.addEventListener('click', (e) => {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        return;
      }
      const tile = e.target.closest('.showcase-tile');
      if (tile && tile.dataset.vehicleId) {
        openDetail(tile.dataset.vehicleId);
      }
    });

    computeBounds(true);
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => computeBounds(false), 120);
    });
    window.addEventListener('load', () => computeBounds(true), { once: true });
  }

  /* ----------------------------------------------------------------
     2. EDITORIAL DETAIL-OVERLAY (Split-View + Galerie-Umschalter)
     ---------------------------------------------------------------- */
  const overlay = document.getElementById('showcase-detail');
  if (!overlay) return;

  const els = {
    counter: overlay.querySelector('[data-detail-counter]'),
    category: overlay.querySelector('[data-detail-category]'),
    title: overlay.querySelector('[data-detail-title]'),
    subtitle: overlay.querySelector('[data-detail-subtitle]'),
    note: overlay.querySelector('[data-detail-note]'),
    model: overlay.querySelector('[data-spec="model"]'),
    year: overlay.querySelector('[data-spec="year"]'),
    power: overlay.querySelector('[data-spec="power"]'),
    drivetrain: overlay.querySelector('[data-spec="drivetrain"]'),
    mileage: overlay.querySelector('[data-spec="mileage"]'),
    color: overlay.querySelector('[data-spec="color"]'),
    price: overlay.querySelector('[data-spec="price"]'),
    availability: overlay.querySelector('[data-spec="availability"]'),
    img: overlay.querySelector('[data-detail-img]'),
    imgWrap: overlay.querySelector('[data-detail-stage]'),
    viewBtns: overlay.querySelectorAll('[data-view-angle]'),
    thumbs: overlay.querySelector('[data-detail-thumbs]'),
    prevBtn: overlay.querySelector('[data-detail-prev]'),
    nextBtn: overlay.querySelector('[data-detail-next]'),
    cta: overlay.querySelector('[data-detail-cta]'),
    closeBtns: overlay.querySelectorAll('[data-detail-close]')
  };

  let currentIdx = 0;
  let currentAngle = 'three-quarter';
  let stageRotX = 0;
  let stageRotY = 0;
  let stageDrag = false;
  let stageLastX = 0;
  let stageLastY = 0;

  /* Bottom-Leiste mit allen weiteren Fahrzeugen aufbauen */
  if (els.thumbs) {
    const tFrag = document.createDocumentFragment();
    VEHICLES.forEach((v, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sd-thumb';
      btn.dataset.vehicleIndex = String(idx);
      btn.setAttribute('aria-label', v.name + ' anzeigen');

      const pic = document.createElement('img');
      pic.src = v.image;
      pic.alt = v.name;
      pic.draggable = false;
      pic.referrerPolicy = 'no-referrer';

      const lbl = document.createElement('span');
      lbl.textContent = v.name;

      btn.appendChild(pic);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => selectVehicle(idx));
      tFrag.appendChild(btn);
    });
    els.thumbs.appendChild(tFrag);
  }

  function applyStageTransform() {
    if (!els.img) return;
    let base = '';
    let origin = '50% 55%';
    switch (currentAngle) {
      case 'front':
        base = 'perspective(1100px) scale(1.06) rotateY(' + (stageRotY - 6).toFixed(2) + 'deg) rotateX(' + (-stageRotX).toFixed(2) + 'deg)';
        origin = '44% 56%';
        break;
      case 'side':
        base = 'perspective(1100px) scale(1.08) translateX(-4%) rotateY(' + (stageRotY + 14).toFixed(2) + 'deg) rotateX(' + (-stageRotX * 0.5).toFixed(2) + 'deg)';
        origin = '62% 58%';
        break;
      case 'detail':
        base = 'perspective(1100px) scale(1.48) translate3d(8%, -4%, 0) rotateY(' + (stageRotY * 0.4).toFixed(2) + 'deg) rotateX(' + (-stageRotX * 0.3).toFixed(2) + 'deg)';
        origin = '38% 62%';
        break;
      default:
        base = 'perspective(1100px) scale(1.02) rotateY(' + stageRotY.toFixed(2) + 'deg) rotateX(' + (-stageRotX).toFixed(2) + 'deg)';
        origin = '50% 54%';
    }
    els.img.style.transformOrigin = origin;
    els.img.style.transform = base;
  }

  function setAngle(angle) {
    currentAngle = angle;
    stageRotX = 0;
    stageRotY = 0;
    els.viewBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.viewAngle === angle));
    });
    applyStageTransform();
  }

  function selectVehicle(idx, instant) {
    currentIdx = (idx + VEHICLES.length) % VEHICLES.length;
    const v = VEHICLES[currentIdx];

    if (els.img) {
      if (instant) {
        els.img.classList.remove('is-switching');
        els.img.src = v.image;
        els.img.alt = v.alt;
        setAngle(currentAngle);
      } else {
        els.img.classList.add('is-switching');
        clearTimeout(els.img._swTimer);
        els.img._swTimer = setTimeout(() => {
          els.img.src = v.image;
          els.img.alt = v.alt;
          els.img.classList.remove('is-switching');
          setAngle(currentAngle);
        }, 110);
      }
    }

    if (els.counter) els.counter.textContent = String(currentIdx + 1).padStart(2, '0') + ' / ' + String(VEHICLES.length).padStart(2, '0');
    if (els.category) els.category.textContent = (v.category + ' · ' + v.year).toUpperCase();
    if (els.title) els.title.textContent = v.name;
    if (els.subtitle) els.subtitle.textContent = v.variant + ' · ' + v.mileage + ' · ' + v.transmission;
    if (els.note) els.note.textContent = v.note;
    if (els.model) els.model.textContent = v.name + ' ' + v.variant;
    if (els.year) els.year.textContent = v.year;
    if (els.power) els.power.textContent = v.power;
    if (els.drivetrain) els.drivetrain.textContent = v.drivetrain;
    if (els.mileage) els.mileage.textContent = v.mileage;
    if (els.color) els.color.textContent = v.color;
    if (els.price) els.price.textContent = v.price;
    if (els.availability) els.availability.textContent = v.availability;

    if (els.thumbs) {
      els.thumbs.querySelectorAll('.sd-thumb').forEach((t, i) => {
        const active = i === currentIdx;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-current', active ? 'true' : 'false');
        if (active) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
      });
    }
  }

  function openDetail(id) {
    const idx = VEHICLES.findIndex((v) => v.id === id);
    currentIdx = idx >= 0 ? idx : 0;
    currentAngle = 'three-quarter';
    selectVehicle(currentIdx, true);
    setAngle('three-quarter');

    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      overlay.classList.add('open');
      const closeBtn = overlay.querySelector('.sd-close');
      if (closeBtn) closeBtn.focus();
    });
  }

  function closeDetail() {
    if (overlay.hidden) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!overlay.classList.contains('open')) overlay.hidden = true;
    }, 280);
  }

  /* Interaktives Drehen / Kippen direkt auf der Großformat-Bühne */
  if (els.imgWrap) {
    els.imgWrap.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      stageDrag = true;
      stageLastX = e.clientX;
      stageLastY = e.clientY;
      els.imgWrap.classList.add('is-orbiting');
    });
    window.addEventListener('pointermove', (e) => {
      if (!stageDrag || overlay.hidden) return;
      const dx = e.clientX - stageLastX;
      const dy = e.clientY - stageLastY;
      stageLastX = e.clientX;
      stageLastY = e.clientY;
      stageRotY = Math.max(-22, Math.min(22, stageRotY + dx * 0.16));
      stageRotX = Math.max(-8, Math.min(8, stageRotX + dy * 0.08));
      applyStageTransform();
    });
    window.addEventListener('pointerup', () => {
      if (!stageDrag) return;
      stageDrag = false;
      if (els.imgWrap) els.imgWrap.classList.remove('is-orbiting');
    });
    els.imgWrap.addEventListener('pointermove', (e) => {
      if (stageDrag || e.pointerType !== 'mouse' || reduced) return;
      const rect = els.imgWrap.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      stageRotY = nx * 10;
      stageRotX = ny * 3.5;
      applyStageTransform();
    });
    els.imgWrap.addEventListener('pointerleave', () => {
      if (stageDrag) return;
      stageRotY = 0;
      stageRotX = 0;
      applyStageTransform();
    });
  }

  els.viewBtns.forEach((b) => b.addEventListener('click', () => setAngle(b.dataset.viewAngle)));
  els.closeBtns.forEach((b) => b.addEventListener('click', closeDetail));
  if (els.prevBtn) els.prevBtn.addEventListener('click', () => selectVehicle(currentIdx - 1));
  if (els.nextBtn) els.nextBtn.addEventListener('click', () => selectVehicle(currentIdx + 1));

  if (els.cta) {
    els.cta.addEventListener('click', (e) => {
      const target = document.getElementById('besuch');
      if (target) {
        e.preventDefault();
        closeDetail();
        setTimeout(() => {
          target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          target.classList.add('search-target-highlight');
          setTimeout(() => target.classList.remove('search-target-highlight'), 1900);
        }, 200);
      } else {
        closeDetail();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDetail();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectVehicle(currentIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectVehicle(currentIdx + 1);
    }
  });

  /* Externe Trigger (z. B. Fahrzeugkarten auf fahrzeuge.html) */
  document.querySelectorAll('[data-showcase-open]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openDetail(el.dataset.showcaseOpen);
    });
  });

  window.VoigtShowcase = { open: openDetail, close: closeDetail, vehicles: VEHICLES, getById: getVehicleById };
})();
