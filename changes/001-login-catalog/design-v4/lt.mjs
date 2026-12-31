import {chromium} from 'file:///D:/kitobi-man/node_modules/playwright/index.mjs';import {serve} from './srv.mjs';
const s=await serve('live',5741);const b=await chromium.launch();const U='http://127.0.0.1:5741/index.html';
await Promise.all([[1366,768],[1024,768],[720,900],[390,844],[360,740]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('response',r=>r.status()>399&&er.push(r.status()+r.url()));
const ov=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)er.push(n+' overflow '+o)};const vis=q=>p.locator(q).evaluateAll(x=>x.filter(e=>e.checkVisibility()).length);const R=[];
await p.goto(U,{waitUntil:'networkidle'});await ov('main');if(w!=720)await p.screenshot({path:`out/l-main-${w}.png`});
await p.click('.cls .chip:nth-child(5)');R.push('class5 '+await vis('.cb .bk')+'/'+await vis('.em0'));await p.click('.cls .chip:nth-child(1)');
await p.click('.ages .chip:nth-child(3)');R.push('age12 lk '+await vis('.ab .lk'));
await p.fill('#q0','кои');await p.press('#q0','Enter');await p.waitForTimeout(150);R.push(new URL(p.url()).hash+' кои '+await vis('.cg .bk'));await ov('cat');
await p.fill('#q1','zzz');R.push('none '+await vis('.none'));await p.screenshot({path:`out/l-none-${w}.png`});await p.click('.clr');R.push('all '+await vis('.cg .bk'));
await p.selectOption('.fl select >> nth=0','1');R.push('cl1 '+await vis('.cg .bk'));await p.click('.kt .chip:nth-child(3)');R.push('cl1+lit '+await vis('.cg .bk'));await p.click('.clr');
await p.click('.cg [data-k=ghul]');await p.waitForTimeout(250);R.push(await p.locator('#v-book h1').innerText()+': '+await p.locator('#v-book .soon').innerText());await ov('book');await p.screenshot({path:`out/l-book-${w}.png`});
for(const v of ['login','register','profile','recover']){await p.goto(U+'#'+v);await p.waitForTimeout(80);await ov(v)}
if(w<901){await p.goto(U+'#catalog');await p.waitForTimeout(80);await p.click('#v-catalog .ib');R.push('menu '+await vis('.mm'));await p.screenshot({path:`out/l-menu-${w}.png`});await p.keyboard.press('Escape');R.push(''+await vis('.mm'))}
console.log(w,R.join(' ; '),'| ERR',er.join(' ; ')||'0');await p.close()}));await b.close();s.close?.();process.exit(0);
