import {curation,catalogSources} from './curation.mjs';import {spawn} from 'node:child_process';
const urls=[...new Set(curation.flatMap(e=>[e.handle,...(e.mergeHandles??[])].map(h=>catalogSources[e.store].origin+'/products/'+h)))];
const p=spawn(process.execPath,['scripts/accessory-finder-36.7/fetch-sources.mjs',...urls],{stdio:'inherit'});process.exitCode=await new Promise(r=>p.on('exit',r));
