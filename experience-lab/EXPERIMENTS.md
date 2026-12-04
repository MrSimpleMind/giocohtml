# Catalogo degli esperimenti

Ogni esperimento deve poter essere rimosso senza riscrivere il motore. Le tecnologie qui sotto sono possibilità, non funzionalità già installate.

| Esperimento | Tecnologia | Dove partire | Vincoli |
|---|---|---|---|
| Città impossibili | Generazione procedurale, instancing | world/observatory.js, random.js | limitare geometrie e collisioni |
| Oceano più realistico | TSL, onde Gerstner, normali procedurali | world/shaders.js | riflessi e trasparenza costosi |
| Nebbia volumetrica | TSL/raymarching | modulo world/atmosphere.js | molti campioni GPU, qualità scalabile |
| Frattali / mondi SDF | Signed distance fields e raymarching | nuova scena a schermo intero | costi per pixel; non serve mesh |
| Ecosistema | Agenti, griglia spaziale, seed | nuovo modulo simulation/ | aggiornamenti a frequenza ridotta |
| Voxel / distruzione | Chunk, greedy meshing, Rapier | nuovo world/voxels.js | memoria, ricostruzione e collisioni |
| Migliaia di particelle | WebGPU compute + fallback CPU | modulo world/particles.js | rilevare supporto compute |
| Illuminazione avanzata | TSL post-processing, bloom, AO | core/renderer.js | test su entrambi i backend |
| Audio spaziale | Web Audio PannerNode | core/audio.js | gesto iniziale, limiti di volume |
| Personaggi / inventario | Macchine a stati, IndexedDB | core/save.js | schema versionato e migrazioni |
| Modelli 3D | GLTFLoader, GLB importato come data URL | modulo world/assets.js | niente decoder/texture remoti |
| Path tracing | Renderer dedicato | esperimento separato | GPU potente; non default |
| Multiplayer | WebRTC o backend | esperimento separato | non autosufficiente: signaling, STUN/TURN |

## Prova consigliata

Cambia seed e dimensioni in config.js. Poi crea una nuova scena sostituendo createWorld(), che restituisce ground, obstacles e update(dt). Mantieni il contratto o aggiorna i moduli che lo consumano. Per una scena non terrestre, sostituisci anche il controller del giocatore e la configurazione della fisica.

## Regola del file unico

Un singolo file di distribuzione non significa un singolo file di sviluppo. Durante lo sviluppo usa moduli. Per immagini e suoni usa generazione procedurale o import incorporati. Per WASM scegli un pacchetto con binario inline. Misura il peso finale e prova offline: il controllo strutturale non intercetta ogni fetch costruito dinamicamente.
