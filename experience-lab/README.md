# HTML Experience Lab

Template riutilizzabile per esperienze web 3D **distribuite come un unico HTML**. Il prototipo originale Torre sulla secca rimane nella radice del repo, intatto. La demo The Observatory è un'isola con un osservatorio, mare animato, vegetazione, particelle, audio sintetizzato e sfere fisiche.

## Avvio (Windows, macOS, Linux)

Installa Node.js 22.12+ (preferibilmente una versione LTS supportata) e Git. Apri PowerShell o il terminale nella cartella del repository.

```sh
cd experience-lab
npm install
npm run check
npm test
npm run dev
```

Apri l'indirizzo stampato da Vite (normalmente http://127.0.0.1:5173). Devi vedere un'isola, un anello di colonne e un nucleo luminoso. In alto compare il backend grafico effettivo, il contatore FPS e lo stato della fisica.

- WASD / frecce: movimento. Desktop: clicca sulla scena o su Visuale FPS per catturare il mouse; guarda muovendo il mouse senza tenere premuto alcun tasto. Esc libera il cursore per usare il menu. Su touch, pulsanti direzionali e trascinamento. Se Pointer Lock viene negato dal browser, resta disponibile il trascinamento.
- Spazio o Lancia sfera: proiettile fisico che rimbalza. Massimo 32 sfere.
- Audio: attiva rumore del mare/vento sintetizzato e suono del lancio.
- Salva / Carica: posizione e orientamento della camera. Riparti: posizione iniziale e rimozione sfere.
- Qualità: risoluzione e ombre ridotte per dispositivi meno potenti.
- Aggiungi ?webgl=1 all'URL per provare esplicitamente il fallback WebGL 2.

## Esportazione

```sh
npm run build
npm run preview
```

Il risultato è **dist/index.html**, non la cartella dei sorgenti. Il plugin incorpora JavaScript, CSS, Three.js e Rapier compat (WASM embedded). Il controllo finale interrompe il build se vengono emessi altri file o sono presenti riferimenti HTML esterni. Copia solo l'HTML su un hosting statico HTTPS. Non serve Node sul server.

Per il test offline: apri dist/index.html, disattiva la rete e ricarica. Se file:// impedisce un'API sul tuo browser, usa npm run preview oppure localhost. Controlla DevTools > Network, non devono esserci richieste esterne. WebGPU richiede browser/GPU compatibili e contesto sicuro; WebGL 2 è il fallback. Non è promessa di compatibilità universale.

## Mappa del codice

| File | Responsabilità |
| --- | --- |
| src/config.js | Seed, velocità, limiti, qualità |
| src/main.js | Avvio e ciclo di aggiornamento |
| src/core/renderer.js | Three.js WebGPU / fallback WebGL 2, camera, qualità |
| src/core/input.js | Tastiera, Pointer Lock FPS desktop, touch e fallback drag |
| src/core/player.js | Movimento in prima persona, terreno e collisioni semplici |
| src/core/physics.js | Rapier WASM, gravità, collisioni sfere e terreno, passo fisso |
| src/core/audio.js | Sintesi sonora con Web Audio API, senza MP3 |
| src/core/save.js | Salvataggio locale versionato e validazione |
| src/core/random.js | Numeri casuali riproducibili |
| src/world/terrain.js | Simplex noise, terreno e colori procedurali |
| src/world/shaders.js | TSL: shader portabili WGSL/GLSL |
| src/world/observatory.js | Scena demo, luce, nebbia, istanze, particelle |
| vite.config.js | Packaging in singolo HTML |
| scripts/ | Controlli sintassi e struttura dell'output |
| tests/ | Test unitari per seed e salvataggi |

### Architettura

Il browser esegue tutto. Il ciclo principale legge input, aggiorna giocatore e simulazione fisica, poi chiede al renderer di disegnare la scena. I contenuti appartengono a world/, i servizi riutilizzabili a core/. Modifica il mondo prima di modificare il motore.

### Cosa è implementato e cosa è un'estensione

Funzionano per progetto: renderer WebGPU con fallback WebGL 2, materiali TSL, terreno deterministico, luci/ombre, nebbia, instancing, particelle, controllo camera e collisione semplice con colonne, fisica rigida Rapier per sfere e terreno, audio sintetico, localStorage.

Non sono implementati: controller fisico completo per il giocatore, raymarching/SDF, fluidi, path tracing, volumetria reale, simulazione GPU compute, AI NPC, audio spaziale avanzato, IndexedDB, multiplayer. Sono estensioni possibili, non dipendenze da aggiungere a prescindere. Vedi EXPERIMENTS.md.

Il giocatore segue matematicamente l'altezza del terreno; le sfere usano invece Rapier. La vegetazione è decorativa, non collide. La nebbia è standard, il mare non simula fluidi. I salvataggi contengono solo camera, non oggetti fisici. Il supporto a localStorage su file:// varia tra browser; localhost/HTTPS è preferibile.

### Debug

- Schermo vuoto: F12 > Console, verifica errori GPU o import. Usa ?webgl=1.
- Sfere assenti: controlla lo stato di Rapier e la console.
- FPS bassi: attiva qualità ridotta; riduci terrainSegments, particelle o istanze.
- Audio assente: clicca Audio ON; il browser richiede un gesto.
- Build con più file: verifica gli asset aggiunti, non usare public/ o fetch di file esterni.

### Fonti ufficiali
- https://threejs.org/manual/pages/webgpurenderer
- https://threejs.org/docs/pages/TSL.html
- https://rapier.rs/docs/user_guides/javascript/getting_started_js/
- https://github.com/jwagner/simplex-noise.js
- https://github.com/richardtallent/vite-plugin-singlefile
- https://developer.mozilla.org/docs/Web/API/Web_Audio_API

Versioni delle dipendenze dirette fissate nel package.json. Dopo la prima installazione conserva package-lock.json per riprodurre le dipendenze transitive. Non ci sono risorse remote a runtime né chiavi API. Prima di pubblicare conserva gli avvisi di licenza delle librerie utilizzate (Three.js, Rapier, simplex-noise). La pubblicazione automatica è predisposta nel workflow Publish Experience Lab; vedere il README della radice per l’attivazione iniziale di GitHub Pages.
