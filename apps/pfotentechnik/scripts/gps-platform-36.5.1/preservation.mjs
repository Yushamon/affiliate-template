import fs from 'node:fs';import crypto from 'node:crypto';
const base=JSON.parse(fs.readFileSync('.search/gps-platform-36.5.1/business-baseline.json'));
const files=Object.entries(base).map(([file,hash])=>({file,unchanged:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')===hash}));
const result={pass:files.every(f=>f.unchanged),files,scope:'Tariff mathematics, device adapter, matching, relevance, commerce and refresh remain byte-identical to the start of 36.5.1.'};
fs.writeFileSync('reports/gps-platform-36.5.1/business-preservation.json',JSON.stringify(result,null,2)+'\n');if(!result.pass)throw Error('Business logic changed.');console.log(JSON.stringify({pass:true,files:files.length}));
