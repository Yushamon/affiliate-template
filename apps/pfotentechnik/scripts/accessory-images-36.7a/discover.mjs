// Read only previously saved public HTML, never credentials/account caches.
import fs from 'node:fs';import{parse}from'parse5';
const out=[];
for(const file of fs.readFileSync('/private/tmp/pt-accessory-image-cache-files.txt','utf8').trim().split('\n').filter(Boolean)){
 const raw=fs.readFileSync(file,'utf8');if(raw[0]==='{')continue;const dom=parse(raw);
 function walk(n){const a=Object.fromEntries((n.attrs??[]).map(x=>[x.name,x.value]));
 if(n.nodeName==='img'&&/media-amazon\.com/.test(a.src??'')&&a.alt?.trim()){
 let x=n,asin=null,href=null;
 for(let k=0;k<8&&x;k++,x=x.parentNode){const b=Object.fromEntries((x.attrs??[]).map(x=>[x.name,x.value]));const m=b.href?.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/);if(m){asin=m[1];href=b.href;break;}if(b['data-asin']?.match(/^[A-Z0-9]{10}$/)){asin=b['data-asin'];break;}}
 if(asin)out.push({asin,title:a.alt,image:a['data-old-hires']||a.src,from:file});
 }for(const c of n.childNodes??[])walk(c);}
 walk(dom);
}
const rows=[...new Map(out.map(r=>[r.asin+'|'+r.image,r])).values()];fs.writeFileSync('research/accessory-images-36.7a/discovered.json',JSON.stringify(rows,null,2));
console.log({candidates:rows.length});for(const r of rows.filter(r=>/filter|ersatz|replacement|ladekabel|charging|montage|adapter|tunnel|schale|bowl|halsband|klammer|kühl|ice.?pack|hub|rfid|anhänger/i.test(r.title)))console.log(JSON.stringify(r));
