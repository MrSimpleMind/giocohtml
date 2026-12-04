import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
async function check(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const path=join(dir,entry.name);
    if(entry.isDirectory())await check(path);
    else if(/\.(?:js|mjs)$/.test(path)){
      const result=spawnSync(process.execPath,['--check',path],{stdio:'inherit'});
      if(result.status!==0)process.exit(result.status||1);
    }
  }
}
await check('src');await check('scripts');await check('tests');
console.log('Sintassi JavaScript OK.');
