# Istruzioni per gli agenti di sviluppo

Obiettivo: creare esperienze ricche, mantenendo un unico HTML finale, senza servizi esterni a runtime. Il prototipo originale ../palace-prototype.html non va modificato salvo richiesta esplicita.

1. Leggi ../RISORSE.md (direzione artistica e fonti), README.md e EXPERIMENTS.md. Usa src/world/ per i contenuti, src/core/ per infrastruttura. Mantieni config.js come punto centrale dei parametri.
2. Non reinventare il renderer, la fisica o l'input quando esistono già. Aggiungi dipendenze solo se giustificate. Usa TSL per shader compatibili con entrambi i backend; non passare ShaderMaterial GLSL direttamente a WebGPURenderer.
3. Nessun CDN, font remoto, fetch di asset, API key, server obbligatorio, dipendenza da public/ o worker esterno. Asset procedurali o importati e incorporati. Conserva licenze di terze parti.
4. Mantieni il fallback WebGL 2 oppure spiega esplicitamente se un esperimento richiede solo WebGPU. Prevedi qualità ridotta, touch, tastiera, riduzione delle chiamate di rendering e limiti per oggetti/particelle. Audio avviato soltanto su gesto.
5. Esegui npm run check, npm test, npm run build. Il build deve contenere soltanto dist/index.html. Poi prova WebGPU e ?webgl=1, movimento, audio, salvataggi, fisica, modalità offline (Network) e viewport mobile; non dichiarare test non eseguiti.
6. Aggiorna README con nuovi controlli, moduli, limiti e procedura di riproduzione. Non sovrascrivere il gioco originale. Non committare node_modules o dist salvo decisione esplicita.
7. Per una nuova esperienza, duplica il template in una cartella separata e cambia name, seed, saveKey e titolo. Evita la condivisione accidentale dei salvataggi.

8. Navigazione desktop standard: riusa createInput e la Pointer Lock API (clic per entrare, movimento libero del mouse, Esc per liberarlo). Mantieni trascinamento touch e fallback quando la cattura non è disponibile. Non invertire gli assi della visuale. Verifica anche il ritorno al menu e il rientro nella modalità FPS.

9. Le esperienze sono pubblicate tramite il workflow Publish Experience Lab: non creare workflow separati che accumulano artifact scaricabili. Per nuovi giochi aggiorna gallery/index.html, scripts/assemble-pages.mjs e il build unico. Mantieni i link relativi e il download del singolo HTML.
