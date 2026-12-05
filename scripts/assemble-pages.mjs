import { mkdir, copyFile, readFile, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const output=resolve(root,'_site');
const entries=[
  ['gallery/index.html','index.html'],
  ['experience-lab/dist/index.html','observatory.html'],
  ['experience-lab/dist-island/index.html','aeolia.html'],
  ['palace-prototype.html','palace-prototype.html'],
  ['zefiro.html','zefiro.html']
];
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for(const [source,dest] of entries){
  const html=await readFile(resolve(root,source),'utf8');
  if(!/<!doctype html>/i.test(html))throw Error('Missing HTML document: '+source);
  await copyFile(resolve(root,source),resolve(output,dest));
}
const gallery=await readFile(resolve(output,'index.html'),'utf8');
for(const [,name] of entries.slice(1)){
  if(!gallery.includes('href="./'+name+'"'))throw Error('Gallery link missing: '+name);
  if(!gallery.includes('href="./'+name+'" download='))throw Error('Gallery download missing: '+name);
}
const actual=(await readdir(output)).sort(),expected=entries.map(e=>e[1]).sort();
if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error('Unexpected published files: '+actual.join(', '));
console.log('Pages output verified: '+actual.join(', '));
