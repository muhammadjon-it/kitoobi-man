import {chromium} from 'file:///D:/kitobi-man/node_modules/playwright/index.mjs';import fs from 'node:fs';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:700,height:900}});await p.goto('file:///'+process.cwd().replace(/\\/g,'/')+'/covers.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const a=[];for(const e of await p.$$('body>div[id]')){const k=await e.getAttribute('id');await e.screenshot({path:`out/c-${k}.png`,omitBackground:true});a.push(`out/c-${k}.png,img/c-${k}.webp,600`);}fs.writeFileSync('cv.txt',a.join(' '));await b.close();
