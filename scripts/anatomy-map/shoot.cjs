const { chromium } = require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('E',e.message));
await p.goto('http://localhost:8765/');await p.waitForFunction(()=>window.go);const o=await p.evaluate(()=>window.go(600,1200));
for(const k in o){fs.writeFileSync(process.argv[2]+'/'+k+'.png',Buffer.from(o[k].split(',')[1],'base64'));}console.log(Object.keys(o));await b.close();})();
