# HTML Experience Lab

[Zefiro](zefiro.html) è un'esperienza di volo nel browser e una possibile base di partenza per nuove esperienze in un singolo HTML.

Dalla [pagina online](https://mrsimplemind.github.io/giocohtml/) puoi [giocare a Zefiro](https://mrsimplemind.github.io/giocohtml/zefiro.html) o scaricare l'HTML.

Prima di una nuova build leggi [RISORSE.md](RISORSE.md) e [AGENTS.md].

## Zefiro: l'approccio "shader-first"

Zefiro è un singolo file di ~40 KB senza dipendenze né build: niente Three.js, niente mesh. Il paesaggio è un campo di altezze procedurale disegnato per pixel con raymarching in un fragment shader WebGL 2 (ombre morbide, acqua con riflessi del terreno, nubi, nebbia atmosferica, quattro ore del giorno). Lo stesso rumore è replicato in JavaScript per collisioni e per tracciare il percorso delle luci nelle valli. La risoluzione si adatta da sola al frame rate. Audio interamente sintetizzato.

Controlli: mouse come cloche (Pointer Lock), Spazio o clic sinistro raffica, WASD/frecce, T ora del giorno, H nasconde l'interfaccia, P salva una foto, M audio, Q qualità, F schermo intero, Esc menu. Touch: trascina per virare, due dita per la raffica. Parametri URL: `?q=low`, `?scale=0.5` (risoluzione interna fissa).

## Pubblicazione automatica

Il workflow [Publish Experience Lab](.github/workflows/publish-pages.yml) verifica e pubblica su GitHub Pages la pagina iniziale e il file `zefiro.html`. Si avvia quando cambiano Zefiro, la pagina iniziale, lo script di pubblicazione o il workflow su `main`. Puoi anche avviarlo dalla scheda Actions.

## Sviluppo locale

Apri `zefiro.html` in un browser con WebGL 2. Per provare anche la pagina pubblicata, prepara `_site` con Node.js 22 e avvia un server locale:

```sh
node scripts/assemble-pages.mjs
python3 -m http.server 8000 --directory _site
```

Apri [localhost:8000](http://localhost:8000/).

## Diritti

Al repository non è stata assegnata una licenza generale.
