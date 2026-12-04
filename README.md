# Lorenzo Carbone — Portfolio

Sito portfolio bilingue (IT / EN) con schede di approfondimento su civic tech, progettazione sociale, rigenerazione urbana e volontariato internazionale.

## Struttura

- `index.html` — Struttura principale e modale scheda progetto
- `styles.css` — Stile, layout 2×2, copertine e galleria responsive
- `projects-data.js` — Contenuti completi IT / EN, copertine e foto dei progetti
- `app.js` — Filtri, switch lingua, copertine SVG fallback e galleria
- `assets/projects/` — Cartelle dedicate alle foto di copertina e galleria di ogni progetto

## Come aggiungere copertine e foto ai progetti

1. Inserisci le immagini nella sottocartella del progetto dentro `assets/projects/` (es. `assets/projects/aula-studio-camerlata/cover.jpg`).
2. In `projects-data.js`, aggiorna per quel progetto:
   - `coverImage: "assets/projects/aula-studio-camerlata/cover.jpg"`
   - `gallery: [{ src: "assets/projects/aula-studio-camerlata/foto-1.jpg", caption: { it: "Didascalia", en: "Caption" } }]`
3. Esegui `git add .`, `git commit -m "Add project photos"` e `git push`.

## Pubblicazione su GitHub Pages

1. Vai su **Settings → Pages → Build and deployment**.
2. Seleziona **Deploy from a branch**, branch `main` e cartella `/ (root)`.
3. Salva: il sito sarà online su `https://lorenzocarbone.github.io/portfolio/`.
