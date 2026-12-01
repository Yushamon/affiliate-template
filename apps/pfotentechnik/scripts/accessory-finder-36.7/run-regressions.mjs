import fs from'node:fs';import{spawn}from'node:child_process';
for(const [name,file,oldOutput]of [['gps','gps-responsive-36.5.2.browser.mjs','../gps-platform-36.5.2/browser'],['feeder','feeder-amazon-products-37.4.2.browser.mjs','../gps-platform-36.5/feeder-products'],['categories','category-expansion-36.6.browser.mjs','../category-expansion-36.6/browser']]){
 const temp='test/.accessory-regression-'+name+'.mjs';const source=fs.readFileSync('test/'+file,'utf8').replace(oldOutput,'../accessory-finder-36.7/regression-'+name);fs.writeFileSync(temp,source);
 try{await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[temp],{stdio:['ignore','pipe','pipe']});const stream=fs.createWriteStream('reports/accessory-finder-36.7/regression-'+name+'.log');child.stdout.pipe(stream);child.stderr.pipe(stream);child.once('exit',code=>{stream.end();code===0?resolve():reject(Error(name+' regression failed: '+code));});});console.log(name+' PASS');}finally{fs.unlinkSync(temp);}
}
