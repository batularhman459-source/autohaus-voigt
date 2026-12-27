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
assets/js/cars.js     Fahrzeugbestand: Name, Preis, Daten (hier pflegen)
assets/js/showcase.js Fahrzeug-Wand (Drehen beim Hover, Reihen ziehen) und Detailansicht
assets/img/cars/      Pro Auto ein Ordner: front.webp, side.webp (freigestellt), 1–8.webp (Fotos)
assets/img/           Logo (Vektor-Pferd + Original)
assets/video/         hero-desktop.mp4 (BMW, quer), hero-mobile.mp4 (M4/M3, hochkant)
```

## Noch offen

- Platzhalter ersetzen: Öffnungszeiten `[ZEITEN]`, Angaben mit `[PRÜFEN]`
- Fotos für die grauen Bildflächen (Übergabe, Innenraum, Gebäude)
- Restlicher Bestand (19 von 65 Autos sind drin, Stand 27.12.2026) oder Anbindung an mobile.de
- Impressum und Datenschutz
