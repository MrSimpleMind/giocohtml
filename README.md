# HTML Experience Lab

Laboratorio di esperienze interattive distribuite come un singolo HTML.

**Galleria online (dopo l'attivazione di GitHub Pages):** https://mrsimplemind.github.io/giocohtml/

| Esperienza | Sorgente | Pagina pubblicata |
|---|---|---|
| Torre sulla secca | [HTML originale](palace-prototype.html) | [Apri](https://mrsimplemind.github.io/giocohtml/palace-prototype.html) |
| The Observatory | [Template modulare](experience-lab/README.md) | [Apri](https://mrsimplemind.github.io/giocohtml/observatory.html) |
| Aeolia | [Isola procedurale](experience-lab/island/README.md) | [Apri](https://mrsimplemind.github.io/giocohtml/aeolia.html) |
| Zefiro | [HTML scritto a mano, raymarching GLSL](zefiro.html) | [Apri](https://mrsimplemind.github.io/giocohtml/zefiro.html) |

La galleria offre accesso diretto e download dei singoli file HTML. Le illustrazioni della galleria sono vettoriali, non screenshot del rendering. Il prototipo originale è preservato.

**Prima di una nuova build leggi [RISORSE.md](RISORSE.md)** (direzione artistica, tecniche, strumenti, fonti e checklist) e [AGENTS.md](AGENTS.md).

## Zefiro: l'approccio "shader-first"

Zefiro è un singolo file di ~40 KB senza dipendenze né build: niente Three.js, niente mesh. Il paesaggio è un campo di altezze procedurale disegnato per pixel con raymarching in un fragment shader WebGL 2 (ombre morbide, acqua con riflessi del terreno, nubi, nebbia atmosferica, quattro ore del giorno). Lo stesso rumore è replicato in JavaScript per collisioni e per tracciare il percorso delle luci nelle valli. La risoluzione si adatta da sola al frame rate. Audio interamente sintetizzato.

Controlli: mouse come cloche (Pointer Lock), Spazio o clic sinistro raffica, WASD/frecce, T ora del giorno, H nasconde l'interfaccia, P salva una foto, M audio, Q qualità, F schermo intero, Esc menu. Touch: trascina per virare, due dita per la raffica. Parametri URL: `?q=low`, `?scale=0.5` (risoluzione interna fissa).

## Pubblicazione automatica

Il workflow [Publish Experience Lab](.github/workflows/publish-pages.yml) verifica e compila entrambe le esperienze con una sola installazione delle dipendenze, crea la galleria e pubblica soltanto quattro file HTML su GitHub Pages. I sorgenti non sono distribuiti tramite Pages (restano nel repository). L'artifact tecnico di Pages scade dopo un giorno; non serve scaricarlo.

Prima configurazione, da effettuare una volta nelle impostazioni del repository:
1. Settings → General → Danger Zone → Change visibility → Public.
2. Settings → Pages → Build and deployment → Source → GitHub Actions.
3. Actions → Publish Experience Lab → Run workflow (main).

Il workflow salta la compilazione quando il repository è privato, così non consuma la quota di minuti. Dopo l'attivazione, le modifiche a motore, giochi e galleria su main avviano automaticamente una nuova pubblicazione. Le modifiche esclusivamente al README non la avviano. Se un build fallisce, il sito già pubblicato non viene sostituito.

Le due vecchie Actions di sola compilazione sono state sostituite. I loro artifact già prodotti scadono secondo la retention originaria; non vengono cancellati da questo workflow.

## Sviluppo locale

Da experience-lab:
```sh
npm install
npm run dev
npm run build
npx vite build --config island/vite.config.js
node island/verify.mjs
```

Dalla radice del repository: `node scripts/assemble-pages.mjs` prepara la stessa galleria nella cartella ignorata `_site`. Servila con un server HTTP locale per provare le esperienze prima della pubblicazione.

Per nuove esperienze: conserva il contratto del motore e i file singoli, aggiorna gallery/index.html, scripts/assemble-pages.mjs e il workflow di build. Nessuna risorsa remota obbligatoria all'esecuzione.

## Diritti

La pubblicazione del repository non implica di per sé una licenza open source. Non è stata assegnata una licenza generale al prototipo originale o alle esperienze. Le librerie utilizzate conservano le proprie licenze.
