import {readdir,readFile} from 'node:fs/promises';
const dir=new URL('../dist-island/',import.meta.url),files=await readdir(dir);
if(files.length!==1||files[0]!=='index.html')throw Error('Output non singolo: '+files);
const html=await readFile(new URL('index.html',dir),'utf8');
if(/<script\b[^>]*\bsrc\s*=/i.test(html)||/<link\b[^>]*\brel\s*=\s*["']?(?:stylesheet|modulepreload)/i.test(html))throw Error('Dipendenza HTML esterna');
console.log('AEOLIA: singolo HTML, '+Math.round(Buffer.byteLength(html)/1024)+' KiB');
