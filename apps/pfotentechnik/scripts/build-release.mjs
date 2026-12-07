import fs from 'node:fs';
import assert from 'node:assert/strict';
import {sourceFingerprint} from './release-readiness/reproducibility.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const app = fileURLToPath(new URL('../',import.meta.url));
const at = process.env.PFOTENTECHNIK_BUILD_AT || new Date().toISOString();
if (!Number.isFinite(Date.parse(at))) throw Error('Invalid PFOTENTECHNIK_BUILD_AT');
const buildFingerprint=sourceFingerprint();
const env = {...process.env,PFOTENTECHNIK_BUILD_AT:new Date(at).toISOString(),SOURCE_DATE_EPOCH:String(Math.floor(Date.parse(at)/1000))};
const require=createRequire(import.meta.url),astro=path.join(path.dirname(require.resolve('astro/package.json')),'bin/astro.mjs');
for(const [command,args] of [[process.execPath,[astro,'build']],[process.execPath,['scripts/admin-privacy/public-build.mjs']],[process.execPath,['scripts/audit-gps-cluster.mjs','--rendered']],[process.execPath,['scripts/product-quality/audit.mjs','--rendered']]]){
 const result=spawnSync(command,args,{cwd:app,env,stdio:'inherit'});
 if(result.status!==0)process.exit(result.status??1);
}
assert.equal(sourceFingerprint(),buildFingerprint,'Source inputs changed while the full build was running');
fs.writeFileSync(path.join(app,'.astro-cache/build-reference.json'),JSON.stringify({referenceAt:env.PFOTENTECHNIK_BUILD_AT,sourceFingerprint:buildFingerprint},null,2)+'\n');
console.log(`Release reference: ${env.PFOTENTECHNIK_BUILD_AT}`);
