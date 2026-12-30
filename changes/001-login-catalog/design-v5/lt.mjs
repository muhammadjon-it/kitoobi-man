// санҷиши саҳифаи зинда: node lt.mjs <бар> <баландӣ> <порт>
import {chromium} from 'file:///D:/kitobi-man/node_modules/playwright/index.mjs';import {serve} from './srv.mjs';
const [w,h,port]=process.argv.slice(2).map(Number);const s=await serve('live',port);const b=await chromium.launch();const U=`http://127.0.0.1:${port}/index.html`;
const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(4000);const er=[],R=[];p.on('pageerror',e=>er.push(e.message));p.on('response',r=>r.status()>399&&er.push(r.status()+r.url()));
const go=async v=>{await p.evaluate(v=>location.hash=v,v);await p.waitForTimeout(90)};const tx=q=>p.locator(q).innerText();const step=async(n,f)=>{try{R.push(n+': '+await f())}catch(e){er.push(n+' '+e.message.split('\n')[0])}};
await p.goto(U,{waitUntil:'load',timeout:20000});const V=await p.evaluate(()=>[...document.querySelectorAll('.v')].map(x=>x.id.slice(2)));
for(const v of V){await go(v);const o=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('.v:not([hidden])')].map(x=>x.id).join()]);if(o[0]>0)er.push(v+' overflow '+o[0]);if(o[1]!=='v-'+v)er.push('route '+v+' '+o[1])}
const bad=await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].map(a=>a.hash.slice(1)).filter(h=>!document.getElementById('v-'+h)));if(bad.length)er.push('dead '+[...new Set(bad)]);
const d=await p.evaluate(()=>{const c={};document.querySelectorAll('[id]').forEach(x=>c[x.id]=(c[x.id]||0)+1);return Object.keys(c).filter(k=>c[k]>1)});if(d.length)er.push('dup '+d);
await go('reader');await step('варақ',async()=>{const a=await tx('#v-reader .pno');await p.locator('#v-reader .spr').click({position:{x:(await p.locator('#v-reader .spr').boundingBox()).width-30,y:200}});await p.waitForTimeout(100);let z=await tx('#v-reader .pno');if(z===a){await p.keyboard.press('ArrowRight')}await p.waitForTimeout(700);z=await tx('#v-reader .pno');await p.screenshot({path:`out/l-read-${w}.png`});return a+' → '+z+' '+(await tx('#v-reader .pg.l h2, #v-reader .pg.l h3')).slice(0,20)});
await step('баста',async()=>{for(let i=0;i<4;i++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(620)}return (await tx('.toast')).slice(0,25)});
await step('шаб',async()=>{await p.click('#v-reader .ngt');return p.evaluate(()=>document.querySelector('#v-reader .rdr').className)});
await go('readernight');await step('худгард',async()=>{const a=await p.evaluate(()=>scrollY);await p.waitForTimeout(1500);return a+'→'+await p.evaluate(()=>scrollY)});
await go('test');await step('тест',async()=>{const g=[0,0,1,3,0,0,2];for(const i of g){await p.locator('#v-test .op label').nth(i).click();await p.click('.an');await p.click('.an')}await p.waitForTimeout(100);return new URL(p.url()).hash+' '+(await tx('#v-result .hu'))+' '+await tx('#v-result .tx h2')});
await go('quiz');await step('викторина',async()=>{for(const i of [1,0,1,0]){await p.locator('.qa button').nth(i).click();await p.waitForTimeout(1200)}return tx('.qz h2')});
await go('ai');await step('AI',async()=>{await p.fill('#v-ai .ask input','Абр чист?');await p.click('#v-ai .ask .btn:not(.cm)');return await tx('.nq')+' '+(await p.locator('#v-ai .ms p').last().innerText()).slice(0,30)});
await go('clubs');await step('клуб',async()=>{await p.fill('#v-clubs .ask input','Салом');await p.press('#v-clubs .ask input','Enter');return p.locator('#v-clubs .c2>section').first().innerText().then(t=>t.includes('Салом'))});
await go('rating');await step('рейтинг',async()=>{await p.click('.nv0 .chip:nth-child(2)');return tx('#v-rating .me1 b')});
await go('market');await step('бозор',async()=>{await p.click('.mw .chip:nth-child(3)');return p.locator('.mkg>*').evaluateAll(x=>x.filter(e=>e.checkVisibility()).length)});
await go('catalog');await step('каталог',async()=>{await p.fill('#q1','ғул');const n=await p.locator('.cg .bk').evaluateAll(x=>x.filter(e=>e.checkVisibility()).length);await p.fill('#q1','zzz');return n+' / none '+await p.locator('#v-catalog .none').isVisible()});
await go('tree');await step('таймер',async()=>{await p.click('.tm0 .chip:nth-child(3)');return tx('.tm0>b')});
await go('lang');await step('забон',async()=>{await p.locator('#v-lang .chips').nth(1).locator('.chip').nth(0).click();return tx('.fil')});
await go('receipts');await step('чек',async()=>{await p.locator('#v-receipts .rb2 .btn').first().click();return tx('#v-receipts .rb2 >> nth=0')});
await go('main');await step('меҳмон',async()=>{await p.fill('#g1','Чаро осмон кабуд аст?');await p.press('#g1','Enter');return p.locator('.gst .ms p').count()});await step('қадам',async()=>{await p.locator('.stp button').first().click();await p.locator('.stp button').first().click();return tx('.sqt')});
if(w<901){await go('home');await step('меню',async()=>{await p.click('#v-home .ib');const a=await p.locator('.mm').isVisible();await p.keyboard.press('Escape');return a+' '+await p.locator('.mm').isVisible()})}
console.log('##',w,V.length,'саҳ. |',R.join(' ; '),'| ERR',er.join(' ; ')||'0');await b.close();process.exit(0);
