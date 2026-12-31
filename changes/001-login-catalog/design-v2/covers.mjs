import {chromium} from 'file:///D:/kitobi-man/node_modules/playwright/index.mjs';import {serve} from './srv.mjs';
const s=await serve('.',5611);const b=await chromium.launch();const p=await b.newPage({viewport:{width:4200,height:1600}});await p.goto('http://127.0.0.1:5611/covers.html');await p.waitForFunction('window.ready');await p.waitForTimeout(400);
for(const id of await p.$$eval('body>div',x=>x.map(e=>e.id)))await p.locator('#'+id).screenshot({path:`out/c-${id}.png`});
await p.evaluate(()=>document.body.style.zoom=.36);await p.screenshot({path:'out/_covers.png',clip:{x:0,y:0,width:1512,height:576}});await b.close();s.close();
