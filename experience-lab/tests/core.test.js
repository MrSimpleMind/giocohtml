import test from 'node:test';
import assert from 'node:assert/strict';
import { seededRandom } from '../src/core/random.js';
import { validateSave } from '../src/core/save.js';
import { CONFIG } from '../src/config.js';

test('seed riproducibile e intervallo [0,1)',()=>{
  const a=seededRandom(42),b=seededRandom(42),c=seededRandom(43);
  const aa=Array.from({length:100},a),bb=Array.from({length:100},b);
  assert.deepEqual(aa,bb);assert.notEqual(aa[0],c());assert.ok(aa.every(x=>x>=0&&x<1));
});
test('salvataggio valido e rifiuto dati incompatibili',()=>{
  const s={version:1,seed:CONFIG.seed,x:0,z:10,yaw:0,pitch:0};
  assert.deepEqual(validateSave(s),{x:0,z:10,yaw:0,pitch:0});
  for(const value of [null,{}, {...s,seed:0},{...s,x:Infinity},{...s,z:1000},{...s,pitch:10},{...s,version:2}])assert.equal(validateSave(value),null);
});
