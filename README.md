# Autohaus Voigt – Website (Konzept)

Statische Website: reines HTML, CSS und JavaScript, ohne Build-Schritt.

## Lokal starten

Im Projektordner einen der Befehle ausführen und dann **http://localhost:8000** öffnen.

Mit Node (funktioniert auch in Windows PowerShell):

```bash
npm install
npm run dev
```

Mit Python:

```bash
python3 -m http.server 8000
```

Mit Node:

```bash
npx serve -l 8000
```

(Die `index.html` per Doppelklick zu öffnen geht auch, ein lokaler Server ist aber näher am echten Hosting.)

## Struktur

```
index.html            Startseite (Intro-Animation, Video-Hero, Highlights, Kontakt)
fahrzeuge.html        Fahrzeugbestand mit Filter
assets/css/style.css  Alle Styles (Farben als CSS-Variablen in :root)
assets/js/main.js     Intro, Scroll-Animationen, Menü, Filter, Website-Suche
assets/js/showcase.js Fahrzeug-Wand (Drehen beim Hover, Reihen ziehen) und Detailansicht;
                      Fahrzeugdaten stehen oben in der Datei, `side` = eigenes Bild der gedrehten Ansicht
assets/img/cars/      Beispielbilder der Fahrzeuge (KI-generiert)
assets/img/           Logo (Vektor-Pferd + Original)
assets/video/         hero-desktop.mp4 (BMW, quer), hero-mobile.mp4 (M4/M3, hochkant)
```

## Noch offen

- Platzhalter in eckigen Klammern ersetzen: `[TELEFON]`, `[STRASSE NR.]`, `[ZEITEN]`, `[PREIS]` …
- Echte Fotos statt der KI-Beispielautos und der grauen Bildflächen
- Fahrzeugbestand an mobile.de anbinden
- Impressum und Datenschutz
