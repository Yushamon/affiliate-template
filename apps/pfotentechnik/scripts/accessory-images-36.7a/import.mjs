// Explicit user-authorized local image import. No prices, offers, compatibility or credentials changed.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import yaml from 'js-yaml';import sharp from 'sharp';
const rows=JSON.parse(fs.readFileSync('research/accessory-images-36.7a/downloads.json','utf8')).filter(r=>r.status==='downloaded'&&r.slug!=='petlibro-luma-ersatz-katzenstreumatte');
const backup='.search/accessory-images-36.7a/before',hash=b=>crypto.createHash('sha256').update(b).digest('hex');fs.mkdirSync(backup,{recursive:true});
const baselineFile='research/accessory-images-36.7a/content-baseline.json';if(!fs.existsSync(baselineFile)){const snapshot={};for(const f of fs.readdirSync('src/content/products').filter(f=>f.endsWith('.md'))){const file='src/content/products/'+f;const raw=fs.readFileSync(file,'utf8');snapshot[file]=hash(raw);fs.writeFileSync(backup+'/'+f,raw);}fs.writeFileSync(baselineFile,JSON.stringify(snapshot,null,2)+'\n');}
const result=[];
for(const r of rows){const file='src/content/products/'+r.slug+'.md',raw=fs.readFileSync(file,'utf8'),parts=raw.split('---'),data=yaml.load(parts[1]);if(!data.accessory)throw Error('Not accessory '+r.slug);if(data.images)throw Error('Existing images require review '+r.slug);
 const dir='src/assets/images/products/'+r.slug;fs.mkdirSync(dir,{recursive:true});const assets=[];
 const source=await sharp(r.file).rotate().flatten({background:'white'}).trim({threshold:8}).png().toBuffer();const trimmed=await sharp(source).metadata();
 for(const [name,w,h,q]of [['hero',1280,720,84],['thumbnail',640,480,82],['comparison',960,720,84]]){const target=dir+'/'+name+'.webp';await sharp(source).resize(w,h,{fit:'contain',background:'white'}).webp({quality:q}).toFile(target);const b=fs.readFileSync(target);assets.push({file:target,width:w,height:h,bytes:b.length,sha256:hash(b)});}
 const imageData=Object.fromEntries(['hero','thumbnail','comparison'].map(name=>[name,{src:`../../assets/images/products/${r.slug}/${name}.webp`,alt:r.alt}]));
 // Append only the new images block and add the existing imageSource schema under accessory.
 parts[1]=parts[1].trimEnd()+'\n'+yaml.dump({images:imageData},{lineWidth:110,noRefs:true});
 parts[1]=parts[1].replace(/^accessory:\s*$/m,'accessory:\n'+yaml.dump({imageSource:{url:r.url,permission:'Automatischer lokaler Bildimport auf ausdrückliche Nutzerfreigabe vom 01.12.2026; Quelle Amazon-Produktabbildung.',checkedAt:'2026-12-01'}},{lineWidth:110,noRefs:true}).trimEnd().split('\n').map(l=>'  '+l).join('\n'));
 const changed=parts.join('---'),after=yaml.load(parts[1]);delete after.images;delete after.accessory.imageSource;
 if(JSON.stringify(data)!==JSON.stringify(after))throw Error('Unexpected non-image content change '+r.slug);
 if(parts.slice(2).join('---')!==raw.split('---').slice(2).join('---'))throw Error('Article body changed');fs.writeFileSync(file,changed);
 result.push({...r,status:'imported',imageOnly:true,sourceComparison:r.note,trimmedWidth:trimmed.width,trimmedHeight:trimmed.height,files:assets});
}
fs.writeFileSync('research/accessory-images-36.7a/imported.json',JSON.stringify(result,null,2)+'\n');console.log({products:result.length,webpFiles:result.length*3,bytes:result.flatMap(r=>r.files).reduce((s,f)=>s+f.bytes,0)});
