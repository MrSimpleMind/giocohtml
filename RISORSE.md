# Risorse e linee guida per esperienze "wow" in un singolo HTML

Documento di riferimento per chiunque costruisca qui una nuova esperienza: persone, Claude, GPT/Codex o altri agenti. Raccoglie la direzione artistica, le tecniche, gli strumenti e le fonti. Leggilo prima di iniziare una build.

## 1. Il principio: shader-first, non mesh-first

Le esperienze in un solo file che impressionano davvero (Shadertoy, demoscene, js13kGames) quasi mai sono "tanti oggetti 3D con l'illuminazione di default". Sono **funzioni matematiche calcolate per pixel dalla GPU**. Così luce, ombre morbide, riflessi, nebbia e atmosfera costano poco e non servono asset.

Lezione dal repo: The Observatory (mesh low-poly + luce standard, 3 MB) sembra un prototipo. Zefiro (raymarching in un fragment shader, 41 KB, zero dipendenze) sembra un paesaggio vero.

Regole pratiche:
- **La qualità percepita viene da luce, colore e movimento**, non dal numero di oggetti. Prima tonemapping (ACES), nebbia atmosferica, luce radente (alba e tramonto), color grading, grana e vignettatura. Poi i contenuti.
- **Una palette forte e coerente**: colore del sole, zenit, orizzonte. Nebbia e orizzonte del cielo devono avere lo stesso colore, così il lontano si fonde col cielo.
- **Movimento di camera**: rollio in virata, FOV che si allarga con la velocità, piccolo shake negli impatti. Anche il menu deve essere vivo (pilota automatico, orbita lenta).
- **Audio sintetizzato** (Web Audio) legato a ciò che succede: vento che segue la velocità, note che salgono con le combo, riverbero generato. Si avvia solo dopo un gesto dell'utente.
- **Risoluzione adattiva**: rendere in un framebuffer a scala variabile in base al frame time, poi upscale con un post-pass. Così regge da un telefono a una GPU desktop.
- **Three.js resta utile** per giochi con tanti oggetti interattivi, fisica e modelli. In quel caso il salto di qualità passa da post-processing, luci curate, materiali e color grading.

## 2. Tecniche usate in Zefiro (da riusare)

File: [`zefiro.html`](zefiro.html), commentato. Le tecniche:

| Tecnica | Dove imparare |
|---|---|
| Raymarching di un campo di altezze | Inigo Quilez, "Terrain raymarching" |
| Rumore con derivate analitiche + fBm "eroso" (le pendenze smorzano le ottave fini) | Inigo Quilez, "Value noise derivatives" e "fBm" |
| Ombre morbide con il raymarching | Inigo Quilez, "Soft shadows in raymarched SDFs" |
| Nebbia con densità che dipende dall'altezza, colorata verso il sole | Inigo Quilez, "Better fog" |
| Hash intero (uint) identico in GLSL e JavaScript (`Math.imul`) | stesso terreno su GPU e CPU: collisioni e logica di gioco coerenti con ciò che si vede |
| Acqua: Fresnel, riflesso del terreno con un secondo raymarch a bassa qualità, scintillio del sole, schiuma sulle rive | — |
| Nuvole 2D su un piano e la loro ombra proiettata sul terreno | economiche e d'impatto |
| Post-pass: aberrazione cromatica, blur radiale con la velocità, vignettatura, grana | rompe il banding e dà un look "filmico" |
| Triangolo a schermo intero con `gl_VertexID` | nessun buffer di vertici |

## 3. Fonti e siti di riferimento

**Shader e grafica procedurale**
- Inigo Quilez, articoli: https://iquilezles.org/articles/ (SDF, raymarching, rumore, fBm, nebbia, ombre, colori). È la fonte numero uno.
- Shadertoy: https://www.shadertoy.com. Cerca "terrain", "clouds", "ocean", "raymarching".
- The Book of Shaders: https://thebookofshaders.com (le basi dei fragment shader).
- WebGL2 Fundamentals: https://webgl2fundamentals.org (WebGL 2 senza librerie).
- Three.js, WebGPU e TSL: https://threejs.org/docs/ (vedi anche experience-lab/README.md).

**Strumenti**
- postprocessing (pmndrs), bloom, SMAA, color grading per Three.js: https://github.com/pmndrs/postprocessing
- Theatre.js, animazioni e camere cinematografiche: https://www.theatrejs.com
- ZzFX, effetti sonori in poche centinaia di byte: https://github.com/KilledByAPixel/ZzFX
- Tone.js, musica e sintesi: https://tonejs.github.io
- Rapier, fisica (già nel template): https://rapier.rs
- glTF Transform, per comprimere modelli da incorporare (meshopt/draco): https://gltf-transform.dev
- Roadroller, compressore JS da demoscene per file minuscoli: https://github.com/lifthrasiir/roadroller
- Spector.js, debug di cosa disegna davvero WebGL: https://spector.babylonjs.com
- vite-plugin-singlefile (già nel template): https://github.com/richardtallent/vite-plugin-singlefile
- Web Audio API: https://developer.mozilla.org/docs/Web/API/Web_Audio_API

**Ispirazione**
- js13kGames, giochi interi in 13 KB: https://js13kgames.com
- Bruno Simon, portfolio 3D giocabile: https://bruno-simon.com
- Dwitter, demo in 140 caratteri: https://www.dwitter.net
- Pouët, archivio della demoscene (intro 4k/64k): https://www.pouet.net

## 4. Idee per le prossime esperienze

- **Particelle GPU**: un milione di punti (simulazione in texture float o con WebGPU compute) che seguono un curl noise, formano figure e reagiscono al mouse e all'audio.
- **Mondo frattale SDF** (Mandelbulb, Menger, kaleidoscopic IFS) da attraversare in volo, con glow e AO.
- **Oceano** con onde Gerstner/FFT, cielo fisico e una barca a vela da governare.
- **Nuvole volumetriche** attraversabili (raymarching 3D con rumore a più ottave).
- **Zefiro 2**: cicli giorno/notte continui, stormi di uccelli (boids), rovine da scoprire.

## 5. Checklist per ogni nuova build

1. Un solo file HTML finale. Nessun CDN, font remoto, fetch di asset o API key a runtime.
2. Fallback chiaro: messaggio se WebGL 2 o WebGPU mancano.
3. Qualità adattiva o modalità leggera (`?q=low`), cap del devicePixelRatio, touch funzionante.
4. Audio solo dopo un gesto, con tasto per spegnerlo.
5. Controlli desktop: Pointer Lock con fallback. Mobile: trascinamento e pulsanti.
6. Menu "vivo" (la scena si muove già dietro il titolo) e modalità foto (nascondi l'interfaccia).
7. Verifica con screenshot (Playwright) di tutte le varianti visive e test della logica di gioco simulando i frame senza rendering.
8. Aggiungi l'esperienza alla galleria (`gallery/index.html`), a `scripts/assemble-pages.mjs` e ai `paths` del workflow; aggiorna il README.
