import { readdir,readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const root=resolve('dist');
const entries=await readdir(root);
if(entries.length!==1||entries[0]!=='index.html')throw new Error('Build non autosufficiente: '+entries.join(', '));
const html=await readFile(resolve(root,'index.html'),'utf8');
if(/<script\b[^>]*\bsrc\s*=/i.test(html)||/<link\b[^>]*\brel\s*=\s*["']?(?:stylesheet|modulepreload)/i.test(html))
  throw new Error('Trovato uno script o un foglio di stile esterno.');
if(/<(?:img|audio|video|source|iframe)\b[^>]*\bsrc\s*=\s*["'](?!data:|blob:)/i.test(html))
  throw new Error('Trovata una risorsa multimediale esterna.');
console.log('OK: dist/index.html unico file, '+Math.round(Buffer.byteLength(html)/1024)+' KiB.');
console.log('Controllo strutturale, non prova runtime: verifica anche in modalità offline.');
