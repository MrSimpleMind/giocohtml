# AEOLIA — The Forgotten Island

Seconda esperienza del laboratorio, progettata per esplorazione senza missioni. Riutilizza renderer, input e PRNG del template originale. Nessun asset remoto: terreno, materiali, architetture, fauna, cielo e audio sono creati proceduralmente.

## Esecuzione / esportazione
Dalla cartella experience-lab, con Node 22.12+:
```sh
npm install
npx vite --config island/vite.config.js
npx vite build --config island/vite.config.js
node island/verify.mjs
```
Output: dist-island/index.html. Il workflow "Publish Experience Lab" pubblica aeolia.html su GitHub Pages; il download è disponibile dalla galleria dopo l’attivazione di Pages. Aprire l'HTML con Chrome/Edge aggiornato (oppure servirlo su HTTPS). Parametri ?webgl=1 per fallback, ?safe=1 per qualità ridotta senza bloom.

## Controlli
WASD/frecce e visuale FPS con mouse libero: Esplora Aeolia o clic sulla scena cattura il mouse, Esc lo libera per il menu. Pulsante Visuale FPS per riprendere; se il browser nega la cattura si può trascinare. Shift corsa; F/Spazio volo; Q/E quota; H nasconde HUD. Su touch, frecce e trascinamento; tasti verticali in volo. Panorama è un volo automatico interrotto dal movimento. Luce cambia fra ora dorata, giorno e crepuscolo. Audio richiede gesto. Foto/HUD nasconde i controlli; pulsante HUD li ripristina.

## Tecniche
- Heightfield 257x257, rumore Simplex multiscala, coste, montagne, laguna, percorso, materiali con colori per quota/pendenza e dettaglio procedurale.
- Sky dome e nuvole procedurali, sole, ombre direzionali, nebbia atmosferica, tre condizioni di luce; bloom opzionale WebGPU.
- Shader TSL oceanico con onde, Fresnel, riflesso analitico del sole, colore in funzione della profondità e schiuma; non è una simulazione fisica o riflessione completa della scena.
- Foresta instanziata: palme, alberi, rocce, erba animata, fiori. Migliaia di istanze, riduzione qualità. Cascata stilizzata e particelle di foschia.
- Santuario con colonne segmentate, archi, muri, detriti, mosaico lastricato e vegetazione.
- Cervi articolati, uccelli in volo, farfalle e cetacei stilizzati, animazioni parametriche. Nessun modello fotorealistico, AI comportamentale o simulazione di animali.
- Audio procedurale con strati ambientali e richiami; niente campioni.
- Navigazione sul terreno con collisioni semplici contro il santuario. Non carica Rapier: qui la fisica rigida non serve. Vegetazione decorativa, volo libero e nessuna interazione di gioco.
- Tutto incorporato in un HTML. Il controllo strutturale e il build non equivalgono a una verifica in un browser reale.
