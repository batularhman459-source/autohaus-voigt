/* Autohaus Voigt – Interaktionen */
(function () {
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Intro (nur Startseite) ---------- */
  const intro = document.querySelector('.intro');
  function finishIntro() {
    body.classList.remove('is-intro');
    body.classList.add('intro-done');
    if (intro) intro.hidden = true;
  }
  function playIntro() {
    if (!intro) { finishIntro(); return; }
    body.classList.remove('intro-done');
    body.classList.add('is-intro');
    intro.hidden = false;
    intro.classList.remove('play');
    void intro.offsetWidth;            // Animation neu starten
    intro.classList.add('play');
    window.scrollTo(0, 0);
    clearTimeout(playIntro.t); clearTimeout(playIntro.h);
    // Hero startet, sobald der Vorhang hochfährt; Intro danach entfernen
    playIntro.h = setTimeout(() => { body.classList.remove('is-intro'); body.classList.add('intro-done'); }, 1900);
    playIntro.t = setTimeout(finishIntro, 2750);
  }
  if (intro) {
    const startHash = window.location.hash;
    // Bei direktem Sprung über Suche/Anker Intro überspringen, damit das Ziel sofort sichtbar ist
    if (startHash && startHash !== '#top' && document.querySelector(startHash)) {
      finishIntro();
    } else {
      // Alle Linien des Pferds zeichnen sich gleichzeitig, leicht versetzt
      const paths = intro.querySelectorAll('.intro-horse path');
      paths.forEach((p) => {
        p.setAttribute('pathLength', '1');
        p.style.animationDelay = (Math.random() * 0.3).toFixed(2) + 's';
      });
      playIntro();
    }
    // Klick aufs Logo spielt das Intro erneut ab
    document.querySelectorAll('[data-replay-intro]').forEach((el) =>
      el.addEventListener('click', (e) => { e.preventDefault(); playIntro(); }));
  } else {
    finishIntro();
  }

  /* ---------- Mobiles Menü ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      body.style.overflow = open ? 'hidden' : '';
      onScroll();
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      body.style.overflow = '';
    }));
  }

  /* ---------- Scroll-Reveal ---------- */
  const reveals = document.querySelectorAll('.reveal, .f-stagger, .f-word.fx');
  // Footer-Spalten nacheinander einblenden
  document.querySelectorAll('.f-stagger').forEach((g) =>
    Array.from(g.children).forEach((c, i) => { c.style.transitionDelay = (0.05 + i * 0.1).toFixed(2) + 's'; }));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Statement: Wörter färben sich beim Scrollen ein ---------- */
  const statement = document.querySelector('.statement p');
  let words = [];
  if (statement) {
    const text = statement.textContent.trim();
    statement.innerHTML = text.split(/\s+/).map((w) => '<span class="word">' + w + '</span>').join(' ');
    words = Array.from(statement.querySelectorAll('.word'));
  }

  /* ---------- Hero-Video: Querformat (PC) oder Hochformat (Handy) ---------- */
  const heroVideo = document.querySelector('.hero-bg');
  if (heroVideo) {
    const portrait = window.matchMedia('(max-aspect-ratio: 1/1)');
    const pickVideo = () => {
      const d = heroVideo.dataset;
      heroVideo.poster = portrait.matches ? d.posterMobile : d.posterDesktop;
      heroVideo.src = portrait.matches ? d.srcMobile : d.srcDesktop;
      const p = heroVideo.play();
      if (p && p.catch) p.catch(() => {});
    };
    pickVideo();
    portrait.addEventListener('change', pickVideo);
  }

  /* ---------- Hero schrumpft beim Scrollen, Quickbar erscheint ---------- */
  const hero = document.querySelector('.hero-frame');
  const nav = document.querySelector('.nav');
  const quickbar = document.querySelector('.quickbar');
  let ticking = false;
  function onScroll() {
    const vh = window.innerHeight;
    if (hero && !reduced) {
      const h = hero.offsetHeight;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      const hc = hero.querySelector('.hero-content');
      if (hc) { hc.style.transform = 'translateY(' + (-p * h * 0.15).toFixed(1) + 'px)'; hc.style.opacity = (1 - p * 1.2).toFixed(3); }
    }
    if (words.length) {
      const r = statement.getBoundingClientRect();
      // 0 wenn der Satz unten reinkommt, 1 wenn er in der oberen Hälfte ist
      const prog = Math.min(Math.max((vh * 0.85 - r.top) / (vh * 0.5), 0), 1);
      const on = Math.round(prog * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < on));
    }
    if (nav) nav.classList.toggle('solid', window.scrollY > 40 || (menu && menu.classList.contains('open')));
    // Video pausieren, sobald die Fahrzeug-Wand es verdeckt
    if (heroVideo) {
      const covered = window.scrollY > vh;
      if (covered && !heroVideo.paused) heroVideo.pause();
      else if (!covered && heroVideo.paused) { const p = heroVideo.play(); if (p && p.catch) p.catch(() => {}); }
    }
    if (quickbar) quickbar.classList.toggle('show', window.scrollY > vh * 0.6);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Fahrzeugfilter ---------- */
  const chips = document.querySelectorAll('.chip[data-filter]');
  const cars = document.querySelectorAll('.car[data-type]');
  const count = document.querySelector('[data-count]');
  function applyFilter(f) {
    if (!chips.length) return;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === f)));
    let n = 0;
    cars.forEach((car) => {
      const show = f === 'alle' || car.dataset.type === f;
      car.hidden = !show;
      if (show) n++;
    });
    if (count) count.textContent = n;
  }
  chips.forEach((chip) => chip.addEventListener('click', () => applyFilter(chip.dataset.filter)));

  /* ---------- Sprung & kurzes Hervorheben ---------- */
  function revealAndHighlight(el) {
    if (!el) return;
    el.classList.add('in');
    el.querySelectorAll('.reveal, .f-stagger, .f-word.fx').forEach((r) => r.classList.add('in'));
    const parentReveal = el.closest('.reveal');
    if (parentReveal) parentReveal.classList.add('in');
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: el.classList.contains('car') || el.classList.contains('tile') ? 'center' : 'start' });
    el.classList.remove('search-target-highlight');
    void el.offsetWidth;
    el.classList.add('search-target-highlight');
    clearTimeout(el._hlTimer);
    el._hlTimer = setTimeout(() => el.classList.remove('search-target-highlight'), 1900);
  }

  /* Filter & Hash aus URL übernehmen (z. B. von globaler Suche) */
  const params = new URLSearchParams(window.location.search);
  const urlFilter = params.get('filter');
  if (urlFilter && chips.length) {
    applyFilter(urlFilter);
  }
  if (window.location.hash && window.location.hash !== '#top') {
    const target = document.querySelector(window.location.hash);
    if (target) {
      setTimeout(() => revealAndHighlight(target), 80);
    }
  }

  /* ---------- Globale Website-Suche ---------- */
  const searchOverlay = document.getElementById('site-search');
  const searchToggles = document.querySelectorAll('.search-toggle');
  if (searchOverlay && searchToggles.length) {
    const input = searchOverlay.querySelector('.search-input');
    const clearBtn = searchOverlay.querySelector('.search-clear');
    const suggestions = searchOverlay.querySelector('.search-suggestions');
    const resultsEl = searchOverlay.querySelector('.search-results');
    const emptyEl = searchOverlay.querySelector('.search-empty');
    const closeEls = searchOverlay.querySelectorAll('[data-search-close]');
    const suggestionChips = searchOverlay.querySelectorAll('.search-chip[data-search-term]');
    const pageName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isFahrzeuge = pageName === 'fahrzeuge.html';

    const normalize = (str) =>
      String(str || '')
        .toLowerCase()
        .replace(/ä/g, 'ae')
        .replace(/ö/g, 'oe')
        .replace(/ü/g, 'ue')
        .replace(/ß/g, 'ss')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9.\-\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const baseNorm = (str) =>
      String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const SITE_INDEX = [
      {
        title: 'Volkswagen Golf',
        category: 'Fahrzeug',
        snippet: '1.5 TSI · 2021 · 48.200 km · Benzin · Kompakt · Neu im Bestand',
        keywords: 'vw volkswagen golf 1.5 tsi 2021 48200 48.200 benzin kompakt neu im bestand auto gebraucht',
        href: 'fahrzeuge.html#car-golf',
        filter: 'alle'
      },
      {
        title: 'BMW 320d Touring',
        category: 'Fahrzeug',
        snippet: 'Automatik · 2020 · 76.500 km · Diesel · Kombi · Top-Zustand',
        keywords: 'bmw 320d touring automatik 2020 76500 76.500 diesel kombi top zustand auto gebraucht',
        href: 'fahrzeuge.html#car-bmw-320d',
        filter: 'alle'
      },
      {
        title: 'Škoda Octavia Combi',
        category: 'Fahrzeug',
        snippet: '2.0 TDI · 2021 · 61.000 km · Diesel · Kombi · Scheckheftgepflegt',
        keywords: 'skoda škoda octavia combi kombi 2.0 tdi 2021 61000 61.000 diesel scheckheftgepflegt auto gebraucht',
        href: 'fahrzeuge.html#car-octavia',
        filter: 'alle'
      },
      {
        title: 'Opel Corsa',
        category: 'Fahrzeug',
        snippet: '1.2 · 2022 · 22.900 km · Benzin · Kleinwagen',
        keywords: 'opel corsa 1.2 2022 22900 22.900 benzin kleinwagen auto gebraucht',
        href: 'fahrzeuge.html#car-corsa',
        filter: 'alle'
      },
      {
        title: 'Mercedes-Benz A 180',
        category: 'Fahrzeug',
        snippet: 'Automatik · 2019 · 68.400 km · Benzin · Kompakt',
        keywords: 'mercedes benz a 180 a180 automatik 2019 68400 68.400 benzin kompakt auto gebraucht',
        href: 'fahrzeuge.html#car-a180',
        filter: 'alle'
      },
      {
        title: 'Toyota Yaris Hybrid',
        category: 'Fahrzeug',
        snippet: 'Automatik · 2022 · 31.700 km · Hybrid · Kleinwagen',
        keywords: 'toyota yaris hybrid automatik 2022 31700 31.700 kleinwagen elektro auto gebraucht',
        href: 'fahrzeuge.html#car-yaris',
        filter: 'alle'
      },
      {
        title: 'Alle Fahrzeuge & Bestand',
        category: 'Seite',
        snippet: 'Aktueller Fahrzeugbestand von Autohaus Voigt in Radevormwald – sofort verfügbar.',
        keywords: 'fahrzeuge bestand autos gebrauchtwagen liste alle sofort verfuegbar mobile.de',
        href: 'fahrzeuge.html',
        filter: 'alle'
      },
      {
        title: 'Kleinwagen',
        category: 'Kategorie',
        snippet: 'Fahrzeugliste filtern: Kleinwagen wie Opel Corsa & Toyota Yaris Hybrid.',
        keywords: 'kleinwagen stadtauto klein filter corsa yaris',
        href: 'fahrzeuge.html?filter=kleinwagen#h-fz',
        filter: 'kleinwagen'
      },
      {
        title: 'Kompaktklasse',
        category: 'Kategorie',
        snippet: 'Fahrzeugliste filtern: Kompakte wie Volkswagen Golf & Mercedes-Benz A 180.',
        keywords: 'kompakt kompaktklasse golf a 180 mercedes filter',
        href: 'fahrzeuge.html?filter=kompakt#h-fz',
        filter: 'kompakt'
      },
      {
        title: 'Kombi',
        category: 'Kategorie',
        snippet: 'Fahrzeugliste filtern: Kombis wie BMW 320d Touring & Škoda Octavia Combi.',
        keywords: 'kombi combi touring familienauto platz bmw skoda octavia filter',
        href: 'fahrzeuge.html?filter=kombi#h-fz',
        filter: 'kombi'
      },
      {
        title: 'SUV',
        category: 'Kategorie',
        snippet: 'Fahrzeugliste filtern: Aktuelle SUV-Angebote im Bestand ansehen.',
        keywords: 'suv gelaendewagen filter',
        href: 'fahrzeuge.html?filter=suv#h-fz',
        filter: 'suv'
      },
      {
        title: 'Startseite – Fahrzeuge mit Charakter',
        category: 'Bereich',
        snippet: 'Willkommen bei Autohaus Voigt – Geprüfte Gebrauchtwagen in Radevormwald.',
        keywords: 'startseite home willkommen voigt autohaus charakter radevormwald',
        href: 'index.html#top'
      },
      {
        title: 'Unser Versprechen',
        category: 'Bereich',
        snippet: 'Jedes Auto sorgfältig ausgewählt. Jedes Gespräch auf Augenhöhe.',
        keywords: 'versprechen sorgfaeltig ausgewaehlt gespraech augenhoehe philosophie',
        href: 'index.html#main-start'
      },
      {
        title: 'Aktuell im Bestand (Highlights)',
        category: 'Bereich',
        snippet: 'Neu im Bestand, Top-Zustand und scheckheftgepflegte Highlights auf der Startseite.',
        keywords: 'aktuell im bestand highlights neu top zustand scheckheftgepflegt mobile.de',
        href: 'index.html#bestand'
      },
      {
        title: 'Auto verkaufen & Inzahlungnahme',
        category: 'Service',
        snippet: 'Verkaufen. Ganz einfach. Fahrzeugdaten schicken, faires Angebot erhalten – auch als Inzahlungnahme.',
        keywords: 'verkaufen ankauf inzahlungnahme bewertung starten faires angebot fahrzeugdaten schluesseluebergabe',
        href: 'index.html#verkaufen'
      },
      {
        title: 'Finanzierung & Monatsrate',
        category: 'Service',
        snippet: 'Finanzieren. Ganz entspannt. Monatsrate statt Komplettpreis – Laufzeit und Anzahlung nach Wunsch.',
        keywords: 'finanzieren finanzierung rate monatsrate laufzeit anzahlung kredit ratenkauf anfragen',
        href: 'index.html#finanzieren'
      },
      {
        title: 'Warum Voigt – Service & Vorteile',
        category: 'Service',
        snippet: 'Geprüft, Garantie, Zulassung inklusive und persönlicher Ansprechpartner.',
        keywords: 'warum voigt service vorteile geprueft historie technisch durchgesehen',
        href: 'index.html#service'
      },
      {
        title: 'Gebrauchtwagengarantie',
        category: 'Service',
        snippet: 'Garantie: Auf Wunsch mit Gebrauchtwagengarantie.',
        keywords: 'garantie gebrauchtwagengarantie schutz absicherung',
        href: 'index.html#service'
      },
      {
        title: 'Zulassung inklusive',
        category: 'Service',
        snippet: 'Wir melden an – Sie fahren los.',
        keywords: 'zulassung anmelden anmeldung kennzeichen inklusive',
        href: 'index.html#service'
      },
      {
        title: 'Persönliche Beratung',
        category: 'Service',
        snippet: 'Ein fester Ansprechpartner, vom ersten Anruf bis zur Übergabe.',
        keywords: 'persoenlich beratung ansprechpartner uebergabe anruf',
        href: 'index.html#service'
      },
      {
        title: 'Kommen Sie vorbei – Kontakt & Besuch',
        category: 'Kontakt',
        snippet: 'Probefahrt, Beratung oder einfach mal schauen. Adresse, Öffnungszeiten, Anfahrt & WhatsApp.',
        keywords: 'kontakt besuch kommen sie vorbei probefahrt beratung adresse radevormwald route planen anfahrt oeffnungszeiten telefon anrufen whatsapp autohof gebaeude',
        href: 'index.html#besuch'
      },
      {
        title: 'Impressum & Datenschutz',
        category: 'Rechtliches',
        snippet: 'Autohaus Voigt · Radevormwald · Bergisches Land · Impressum, Datenschutz & mobile.de.',
        keywords: 'impressum datenschutz rechtliches mobile.de bergisches land footer',
        href: (isFahrzeuge ? 'fahrzeuge.html' : 'index.html') + '#footer'
      }
    ];

    /* Zusätzliche Texte der aktuellen Seite automatisch indexieren */
    const autoEntries = [];
    document.querySelectorAll('main section[id], main .tile[id]').forEach((sec) => {
      const id = sec.id;
      if (!id) return;
      const alreadyHref = (isFahrzeuge ? 'fahrzeuge.html' : 'index.html') + '#' + id;
      if (SITE_INDEX.some((item) => item.href === alreadyHref)) return;
      const heading = sec.querySelector('h1, h2, h3');
      const title = heading ? heading.textContent.trim().replace(/\s+/g, ' ') : id;
      const text = sec.textContent.trim().replace(/\s+/g, ' ');
      if (text) {
        autoEntries.push({
          title,
          category: 'Bereich',
          snippet: text.slice(0, 120),
          keywords: text,
          href: alreadyHref
        });
      }
    });
    const SEARCH_ITEMS = SITE_INDEX.concat(autoEntries);

    let currentResults = [];
    let activeIdx = -1;

    function appendHighlighted(parent, text, query) {
      const raw = String(text || '');
      const trimmed = query.trim();
      if (!trimmed) {
        parent.appendChild(document.createTextNode(raw));
        return;
      }
      const normRaw = baseNorm(raw);
      const tokens = trimmed.split(/\s+/).map(baseNorm).filter(Boolean).sort((a, b) => b.length - a.length);
      if (!tokens.length) {
        parent.appendChild(document.createTextNode(raw));
        return;
      }
      const ranges = [];
      tokens.forEach((tok) => {
        let idx = 0;
        while ((idx = normRaw.indexOf(tok, idx)) !== -1) {
          ranges.push([idx, idx + tok.length]);
          idx += tok.length;
        }
      });
      if (!ranges.length) {
        parent.appendChild(document.createTextNode(raw));
        return;
      }
      ranges.sort((a, b) => a[0] - b[0]);
      const merged = [ranges[0]];
      for (let i = 1; i < ranges.length; i++) {
        const last = merged[merged.length - 1];
        if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]);
        else merged.push(ranges[i]);
      }
      let pos = 0;
      merged.forEach(([start, end]) => {
        if (start > pos) parent.appendChild(document.createTextNode(raw.slice(pos, start)));
        const mark = document.createElement('mark');
        mark.textContent = raw.slice(start, end);
        parent.appendChild(mark);
        pos = end;
      });
      if (pos < raw.length) parent.appendChild(document.createTextNode(raw.slice(pos)));
    }

    function normalizePath(pathname) {
      const p = String(pathname || '/').replace(/\/+$/, '') || '/';
      return p === '/' ? '/index.html' : p;
    }

    function navigateToItem(item) {
      closeSearch();
      const targetUrl = new URL(item.href, window.location.href);
      const samePage = normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname);
      if (samePage) {
        if (item.filter && chips.length) {
          applyFilter(item.filter);
        }
        const hash = targetUrl.hash;
        if (hash) {
          const targetEl = document.querySelector(hash);
          if (targetEl) {
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', hash);
            }
            revealAndHighlight(targetEl);
            return;
          }
        }
      }
      window.location.href = item.href;
    }

    function setActive(index) {
      const nodes = resultsEl.querySelectorAll('.search-result');
      if (!nodes.length) { activeIdx = -1; return; }
      activeIdx = (index + nodes.length) % nodes.length;
      nodes.forEach((n, i) => {
        const isAct = i === activeIdx;
        n.classList.toggle('active', isAct);
        n.setAttribute('aria-selected', String(isAct));
        if (isAct) n.scrollIntoView({ block: 'nearest' });
      });
    }

    function renderResults(rawQuery) {
      const q = rawQuery.trim();
      clearBtn.hidden = q.length === 0;
      suggestions.hidden = q.length > 0;
      resultsEl.replaceChildren();
      activeIdx = -1;

      if (!q) {
        emptyEl.hidden = true;
        currentResults = [];
        return;
      }

      const queryWords = q
        .split(/\s+/)
        .map((w) => ({ norm: normalize(w), raw: baseNorm(w) }))
        .filter((w) => w.norm || w.raw);

      if (!queryWords.length) {
        emptyEl.hidden = true;
        currentResults = [];
        return;
      }

      const scored = [];
      SEARCH_ITEMS.forEach((item) => {
        const titleNorm = normalize(item.title);
        const titleRaw = baseNorm(item.title);
        const snipNorm = normalize(item.snippet);
        const snipRaw = baseNorm(item.snippet);
        const kwNorm = normalize(item.keywords);
        const catNorm = normalize(item.category);
        const hay = titleNorm + ' ' + snipNorm + ' ' + kwNorm + ' ' + catNorm;
        const hayRaw = titleRaw + ' ' + snipRaw + ' ' + baseNorm(item.keywords) + ' ' + baseNorm(item.category);

        const allMatch = queryWords.every((w) =>
          (w.norm && hay.includes(w.norm)) || (w.raw && hayRaw.includes(w.raw))
        );
        if (!allMatch) return;

        let score = 0;
        queryWords.forEach((w) => {
          if ((w.norm && titleNorm.startsWith(w.norm)) || (w.raw && titleRaw.startsWith(w.raw))) score += 30;
          else if ((w.norm && titleNorm.includes(w.norm)) || (w.raw && titleRaw.includes(w.raw))) score += 20;
          if (w.norm && catNorm.includes(w.norm)) score += 8;
          if ((w.norm && snipNorm.includes(w.norm)) || (w.raw && snipRaw.includes(w.raw))) score += 6;
          if (w.norm && kwNorm.includes(w.norm)) score += 4;
        });
        scored.push({ item, score });
      });

      scored.sort((a, b) => b.score - a.score);
      currentResults = scored.slice(0, 10).map((s) => s.item);

      if (!currentResults.length) {
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;

      currentResults.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-result';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', 'false');

        const main = document.createElement('span');
        main.className = 'search-result-main';

        const top = document.createElement('span');
        top.className = 'search-result-top';

        const cat = document.createElement('span');
        cat.className = 'search-result-cat';
        cat.textContent = item.category;

        const title = document.createElement('span');
        title.className = 'search-result-title';
        appendHighlighted(title, item.title, q);

        top.appendChild(cat);
        top.appendChild(title);

        const snippet = document.createElement('span');
        snippet.className = 'search-result-snippet';
        appendHighlighted(snippet, item.snippet, q);

        main.appendChild(top);
        main.appendChild(snippet);

        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        arrow.setAttribute('viewBox', '0 0 12 12');
        arrow.setAttribute('fill', 'none');
        arrow.setAttribute('stroke', 'currentColor');
        arrow.setAttribute('stroke-width', '1.6');
        arrow.setAttribute('aria-hidden', 'true');
        arrow.classList.add('search-result-arrow');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M4 2l4 4-4 4');
        arrow.appendChild(path);

        btn.appendChild(main);
        btn.appendChild(arrow);

        btn.addEventListener('mouseenter', () => setActive(idx));
        btn.addEventListener('click', () => navigateToItem(item));
        resultsEl.appendChild(btn);
      });
    }

    function openSearch() {
      if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
      searchOverlay.hidden = false;
      searchToggles.forEach((b) => b.setAttribute('aria-expanded', 'true'));
      body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        searchOverlay.classList.add('open');
        input.focus();
        input.select();
      });
      renderResults(input.value);
    }

    function closeSearch() {
      if (searchOverlay.hidden) return;
      searchOverlay.classList.remove('open');
      searchToggles.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      body.style.overflow = '';
      setTimeout(() => {
        if (!searchOverlay.classList.contains('open')) {
          searchOverlay.hidden = true;
        }
      }, 280);
    }

    searchToggles.forEach((btn) => btn.addEventListener('click', () => {
      if (searchOverlay.hidden) openSearch();
      else closeSearch();
    }));
    closeEls.forEach((el) => el.addEventListener('click', closeSearch));
    clearBtn.addEventListener('click', () => {
      input.value = '';
      renderResults('');
      input.focus();
    });
    suggestionChips.forEach((chip) => chip.addEventListener('click', () => {
      input.value = chip.dataset.searchTerm || '';
      renderResults(input.value);
      input.focus();
    }));
    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive(activeIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(activeIdx - 1);
      } else if (e.key === 'Enter') {
        if (currentResults.length) {
          e.preventDefault();
          navigateToItem(currentResults[activeIdx >= 0 ? activeIdx : 0]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchOverlay.hidden) openSearch();
        else closeSearch();
      } else if (e.key === 'Escape' && !searchOverlay.hidden) {
        closeSearch();
      }
    });
  }
})();
