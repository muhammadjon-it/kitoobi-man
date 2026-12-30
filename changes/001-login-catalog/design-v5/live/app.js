// Намунаи зиндаи «Китоби ман»: ҳамаи саҳифаҳо дар як файл, гузариш бо #ном
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const on=(s,e,f)=>$$(s).forEach(x=>x.addEventListener(e,f));
const D=JSON.parse($('#data').textContent),AGE=13,calm=matchMedia('(prefers-reduced-motion: reduce)');
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const tpl=i=>$('#'+i).content.cloneNode(true);
const ts=$('.toast'),mm=$('.mm');let tm;
function say(t){ts.textContent=t;ts.hidden=false;clearTimeout(tm);tm=setTimeout(()=>ts.hidden=true,3500)}
const press=(box,b)=>$$('.chip',box).forEach(c=>{const y=c===b;c.classList.toggle('on',y);c.setAttribute('aria-pressed',y)});
const V=$$('.v').map(x=>x.id.slice(2)),done=new WeakSet();

/* каталог */
const norm=s=>s.toLowerCase().replace(/[ғӣқӯҳҷё]/g,c=>({ғ:'г',ӣ:'и',қ:'к',ӯ:'у',ҳ:'х',ҷ:'ч',ё:'е'})[c]);
const cg=$('.cg'),none=$('#v-catalog .none'),cnt=$('.cnt'),q=$('#q1'),sels=$$('#v-catalog .fl select');let kt='Ҳама';
function filter(){const t=norm(q.value.trim()),[cl,sub,lng,age]=sels.map(s=>s.selectedIndex?s.value:'');let n=0;
  for(const c of $$('.bk',cg)){const b=D[c.dataset.k];const ok=(!t||norm(b.t+' '+b.a).includes(t))&&(kt==='Ҳама'||(kt==='Дарсӣ')===b.d)&&(!cl||b.c==cl)&&(!sub||b.s===sub)&&(!lng||b.l===lng)&&(!age||parseInt(b.g)<=parseInt(age));c.hidden=!ok;n+=ok}
  cnt.textContent=n+' китоб, аз рӯи алифбо';cnt.hidden=!n;if(none)none.hidden=!!n}
q.addEventListener('input',filter);sels.forEach(s=>s.addEventListener('change',filter));
on('.kt','click',e=>{const b=e.target.closest('.chip');if(b){kt=b.textContent;press(e.currentTarget,b);filter()}});
on('.clr','click',()=>{q.value='';sels.forEach(s=>s.selectedIndex=0);kt='Ҳама';press($('.kt'),$('.kt .chip'));filter();q.focus()});
const find=()=>{q.value=$('#q0').value;filter();location.hash='catalog'};
on('.hero form','submit',e=>{e.preventDefault();find()});on('.hero form .btn','click',e=>{e.preventDefault();find()});

/* саҳифаи асосӣ */
on('.cls','click',e=>{const b=e.target.closest('.chip');if(!b)return;const one=b.textContent==='1';$('.cb').hidden=!one;$('.em0').hidden=one});
const lock=(c,y,g)=>{c.classList.toggle('lk',y);$('.lb',c)?.remove();if(y){const s=el('span','lb');s.append(tpl('lk'));$('.tile',c).append(s)}$('.age',c).textContent=g+(y?', ҳоло қулф':'')};
on('.ages','click',e=>{const b=e.target.closest('.chip');if(b)$$('.ab .bk').forEach(c=>{const g=D[c.dataset.k].g;lock(c,+b.textContent<parseInt(g),g)})});
let sq=7;on('.stp button','click',e=>{sq=Math.max(0,Math.min(10,sq+(e.currentTarget.getAttribute('aria-label')==='Зиёд'?1:-1)));
  $$('.sqs i').forEach((x,i)=>x.classList.toggle('y',i<sq));const y=sq>5;$('.sqt b').textContent=sq+' ҷавоби дуруст.';const s=$('.sqt span');s.className=y?'ok':'no1';s.textContent=y?'Гузаштед':'Ҳоло нагузаштед';$('.stp .mu').textContent=sq*10+' %, '+(y?'шумо '+sq*10+' балл мегиред':'барои гузаштан 60 % лозим')});

/* китоб */
let open='tab';
function book(k){if(k==='tab')return;const b=D[k];say('Дар намуна танҳо «Табиатшиносӣ» пурра аст. Дар сайти тайёр «'+b.t+'» ҳам ҳамин хел кушода мешавад.')}

/* хондан: варақзанӣ */
const PG=[
['h','Ҳаво','p','Ҳаво моро аз ҳар тараф иҳота кардааст. Мо онро намебинем, вале вақте шамол мевазад, ҳис мекунем.','p','Ҳаво ранг ва бӯй надорад. Бе он на инсон, на ҳайвон ва на растанӣ зиндагӣ карда метавонад.'],
['h3','Санҷед','p','Стакани холиро чаппа карда, ба об фурӯ баред. Об ба дохили стакан намедарояд, чунки он ҷо ҳаво ҳаст.','p','Пас стакани «холӣ» дар асл холӣ нест.'],
null,null,
['h','Абрҳо','p','Абр аз миллионҳо қатраи майда иборат аст. Онҳо чунон сабуканд, ки дар ҳаво муаллақ меистанд.','p','Абрҳои сафед ҳавои хубро нишон медиҳанд, абрҳои хокистарранг бошанд, борон меоранд.'],
['h3','Мушоҳида','p','Як ҳафта ҳар субҳ ба осмон нигоҳ кунед ва дар дафтар нависед: абр ҳаст ё не, борон борид ё не.','p','Дар охири ҳафта бубинед, баъд аз кадом абр борон омад.'],
['h','Барф ва жола','p','Агар дар боло ҳаво хеле хунук бошад, қатраҳо ях мебанданд. Он гоҳ ба ҷойи борон барф меборад.'],
['p','Ҳар барфпора шаш нӯг дорад, вале ду барфпораи тамоман якхела ёфтан душвор аст.','h3','Савол','p','Чаро дар кӯҳҳои баланд барф ҳатто дар тобистон об намешавад?']];
const RD=$('#v-reader'),spr=$('.spr',RD),L=$('.pg.l',spr),R=$('.pg.r0',spr),pop=$('.pop',spr);
const orig=[L,R].map(x=>[...x.childNodes].map(n=>n.cloneNode(true)));let at=2,busy=false;const narrow=()=>getComputedStyle(R).display==='none';
function fillPg(box,i){box.replaceChildren();if(PG[i])for(let j=0;j<PG[i].length;j+=2)box.append(el({h:'h2',h3:'h3',p:'p'}[PG[i][j]],'',PG[i][j+1]));else box.append(...orig[i-2].filter(n=>n.nodeName!=='SMALL').map(n=>n.cloneNode(true)));
  if(!$('small',box))box.append(el('small','',32+i))}
function draw(){if(!narrow())at&=~1;fillPg(L,at);if(at+1<PG.length)fillPg(R,at+1);pop.hidden=true;const n=narrow();$('.pno b',RD).textContent=n?32+at:(32+at)+'–'+(33+at);$('.rb0 .bar i',RD).style.width=(32+at)/128*100+'%'}
function turn(d){if(busy)return;const st=narrow()?1:2,to=at+d*st;if(to<0||to>=PG.length){say(d>0?'Намуна ин ҷо тамом мешавад. Дар сайти тайёр китоб то охир хонда мешавад.':'Ин аввали намуна аст');return}
  if(calm.matches){at=to;draw();return}
  busy=true;const lf=el('div','leaf '+(d>0?'f':'b'));spr.append(lf);if(d>0){at=to;draw()}
  setTimeout(()=>{if(d<0){at=to;draw()}lf.remove();busy=false},500)}
on('#v-reader .prv','click',()=>turn(-1));on('#v-reader .nxt','click',()=>turn(1));
spr.addEventListener('click',e=>{if(e.target.closest('mark')){pop.hidden=!pop.hidden;return}if(e.target.closest('.pop')){say('Тарҷума, савол ба AI ё дафтари иқтибос');return}
  if(!pop.hidden){pop.hidden=true;return}const b=spr.getBoundingClientRect();turn(e.clientX>b.left+b.width/2?1:-1)});
let sx=null;spr.addEventListener('pointerdown',e=>sx=e.clientX);spr.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>60){turn(e.clientX<sx?1:-1);busy||0}sx=null});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){mm.hidden=true;pop.hidden=true}if(!RD.hidden&&!e.target.closest('input,select,textarea')){if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)}});
on('.ngt','click',e=>{const b=e.currentTarget.closest('.rdr');b.classList.toggle('nt0');done.add(e)});
let fz=0;on('.rt0 .ib2:not(.ngt)','click',e=>{fz=(fz+1)%3;$$('.pg,.scr').forEach(p=>p.style.fontSize=fz?({1:'21px',2:'24px'})[fz]:'');say(['Андозаи муқаррарӣ','Ҳарфи калон','Ҳарфи калонтар'][fz])});
let left=760;const mmss=s=>(s/60|0)+':'+String(s%60).padStart(2,'0');
setInterval(()=>{const v=location.hash.slice(1);if(['reader','readernight','translate'].includes(v)&&left>0){left--;$$('.tmr b').forEach(b=>b.textContent=mmss(left));if(!left)say('Вақт тамом шуд. Акнун тестро супоридан мумкин аст.')}},1000);

/* худгард */
let sp=120,play=false,fr=0;const NT=$('#v-readernight'),pb=$('.rnd',NT);
const scr=$('.scr',NT);for(const p of [4,5,6,7,0,1])for(let j=0;j<PG[p].length;j+=2)scr.append(el(PG[p][j]==='p'?'p':'h2','',PG[p][j+1]));
const setP=y=>{play=y;pb.replaceChildren(tpl(y?'t-pause':'t-play'));pb.setAttribute('aria-label',y?'Истодан':'Сар кардан')};
let acc=0,lt=0;function tick(t){if(play&&!NT.hidden){acc+=(t-lt)/1000*sp/6;if(acc>=1){scrollBy(0,acc|0);acc%=1}}lt=t;fr=requestAnimationFrame(tick)}
pb.addEventListener('click',()=>setP(!play));$$('.spd button',NT).forEach((b,i)=>b.addEventListener('click',()=>{sp=Math.max(60,Math.min(300,sp+(i?20:-20)));$('.spd b',NT).textContent=sp+' калима'}));

/* гӯш кардан */
const LS=$('#v-listen'),lb=$('.big1',LS);let lp=false,pos=204;const drawL=()=>{const s=$$('.trk span',LS);s[0].textContent=mmss(pos);$('.trk .bar i',LS).style.width=pos/536*100+'%';lb.replaceChildren(tpl(lp?'t-pause':'t-play'));lb.setAttribute('aria-label',lp?'Истодан':'Гӯш кардан')};
lb.addEventListener('click',()=>{lp=!lp;drawL();if(lp)say('Дар намуна овоз нест, танҳо кори тугмаҳо нишон дода мешавад')});
$$('.ply button:not(.big1)',LS).forEach((b,i)=>b.addEventListener('click',()=>{pos=Math.max(0,Math.min(536,pos+(i?15:-15)));drawL()}));
setInterval(()=>{if(lp&&!LS.hidden&&pos<536){pos++;drawL()}},1000);drawL();
on('.plst>div','click',e=>{$$('.plst>div').forEach(x=>x.classList.toggle('on',x===e.currentTarget));const s=$('span',e.currentTarget).textContent;$('h1',LS).textContent=s;pos=0;drawL()});

/* тарҷума */
const TR=$('#v-translate'),trp=$$('.r0 p',TR),ru=trp.map(p=>p.innerHTML),en=['Water in nature is always moving. When the sun warms a lake or a river, the water at the top moves faster and rises into the air. This is called evaporation.','High up the air is colder. There the vapour turns into small drops, and a cloud appears. The drops grow and return to the earth as rain or snow.'];
$('.chips',TR).addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)trp.forEach((p,i)=>{if(b.textContent==='Англисӣ')p.textContent=en[i];else p.innerHTML=ru[i]})});

/* викторина: 5 савол */
const QZ=[['Аз гармии офтоб об ба чӣ табдил меёбад?',['Ба ях','Ба буғ','Ба хок','Ба намак'],1],['Абр аз чӣ пайдо мешавад?',['Аз дуд','Аз қатраҳои об','Аз чанг','Аз шамол'],1],['Кай ба ҷойи борон барф меборад?',['Вақте ҳаво хунук аст','Вақте шамол нест','Танҳо шабона','Вақте офтоб гарм аст'],0],['Оби борон баъд ба куҷо меравад?',['Гум мешавад','Ба кӯлу дарё','Ба Моҳ','Ба офтоб'],1],['Бухоршавӣ кай тезтар аст?',['Дар рӯзи гарм','Дар рӯзи хунук','Дар зери ях','Ҳеҷ гоҳ'],0]];
const qz=$('.qz');let qi=1,qr=1,qt=0;
function drawQ(){const [t,a]=QZ[qi];$('.row b',qz).textContent='Викторина, '+(qi+1)+' аз 5';$$('.sg i',qz).forEach((x,i)=>x.classList.toggle('y',i<=qi));$('h2',qz).textContent=t;qt=20;$('.qa',qz).replaceChildren(...a.map((x,i)=>{const b=el('button','',x);b.type='button';b.addEventListener('click',()=>ans(i));return b}))}
function ans(i){const bs=$$('.qa button',qz),g=QZ[qi][2];if(bs[0].disabled)return;bs.forEach(b=>b.disabled=true);bs[g].className='ok';if(i===g)qr++;else if(i>=0)bs[i].className='no';qt=0;
  setTimeout(()=>{if(++qi<5)drawQ();else{$('h2',qz).textContent=qr+' аз 5 дуруст';const b=el('button','on','Аз нав сар кардан');b.type='button';b.addEventListener('click',()=>{qi=0;qr=0;drawQ()});$('.qa',qz).replaceChildren(b)}},1100)}
drawQ();setInterval(()=>{if(qt>0&&!$('#v-quiz').hidden){qt--;$('.cd',qz).lastChild.textContent='0:'+String(qt).padStart(2,'0');if(!qt)ans(-1)}},1000);

/* тест: аз саволи 4 то 10 */
const TS=[null,['Обро чӣ гарм мекунад?',['Офтоб','Моҳ','Шамол','Хок'],0],['Буғи об дар ҳавои хунук ба чӣ табдил меёбад?',['Ба дуд','Ба қатраҳо','Ба чанг','Ба шамол'],1],['Кадоме аз инҳо об нест?',['Ях','Барф','Буғ','Рег'],3],['Аз абр чӣ меборад?',['Борон ва барф','Танҳо шамол','Нур','Хок'],0],['Чаро либоси тар дар офтоб хушк мешавад?',['Об бухор мешавад','Об ба либос мечаспад','Об ях мебандад','Об ранг мешавад'],0],['Гардиши об кай тамом мешавад?',['Дар зимистон','Шабона','Ҳеҷ гоҳ','Дар тобистон'],2]];
const tv=$('.ts'),tb=$('.an',tv),rs=$('.rs',tv);let ti=0,tg=3,ok0=0,phase=0;
tb.addEventListener('click',()=>{if(phase===0){const i=$$('.op input',tv).findIndex(x=>x.checked);if(i<0){rs.hidden=false;rs.className='rs';rs.textContent='Аввал як ҷавобро интихоб кунед';return}
    const y=i===ok0;if(y)tg++;rs.hidden=false;rs.className='rs '+(y?'ok':'no1');rs.textContent=y?'Дуруст!':'Нодуруст. Ҷавоб: '+$$('.op label',tv)[ok0].textContent;$$('.op input',tv).forEach(x=>x.disabled=true);phase=1;tb.textContent=ti<6?'Саволи оянда':'Натиҷаро дидан';$('.hh .mu',tv).textContent=tg+' ҷавоби дуруст';return}
  if(ti===6){result();ti=0;tg=3;location.hash='result';return}
  ti++;phase=0;const [t,a,g]=TS[ti];ok0=g;$('h2',tv).textContent=t;const sv=$(':scope>svg',tv);if(sv)sv.style.display='none';$$('.op label',tv).forEach((l,i)=>{const n=$('input',l);n.checked=false;n.disabled=false;l.classList.remove('on');l.replaceChildren(n,a[i])});rs.hidden=true;tb.textContent='Ҷавоб додан';$('.hh b',tv).textContent='Саволи '+(ti+4)+' аз 10';$$('.sg i',tv).forEach((x,i)=>x.classList.toggle('y',i<ti+4))});
function result(){const v=$('#v-result'),h=$('.hu',v);h.textContent=tg*10+' %';$('.tx h2',v).textContent=(tg>5?'Гузаштед! ':'Ҳоло нагузаштед. ')+tg+' ҷавоби дуруст';$$('.tx .sg i',v).forEach((x,i)=>x.classList.toggle('y',i<tg))}

/* устоди AI */
const AN={'Абр чист?':'Абр миллионҳо қатраи майдаи об аст, ки дар ҳаво муаллақ истодаанд. Онҳо аз буғи об пайдо мешаванд.','Барф чӣ тавр пайдо мешавад?':'Агар дар боло ҳаво хеле хунук бошад, қатраҳои об ях мебанданд ва ба ҷойи борон барф меборад.','чаро осмон кабуд аст?':'Нури офтоб аз рангҳои гуногун иборат аст. Ҳаво ранги кабудро аз ҳама бештар пароканда мекунад.'};
let nq=7;function ask(ms,t,p){const a=el('p','q',t),b=el('p','',Object.entries(AN).find(([k])=>norm(k)===norm(t))?.[1]||'Ин намуна аст ва AI ҳоло пайваст нест. Дар сайти тайёр устод ба ҳамин савол аз рӯи китоби шумо ҷавоб медиҳад.');ms.append(a,b);b.scrollIntoView({block:'nearest'});if(p){nq=Math.max(0,nq-1);$('.nq').textContent=nq}}
const AV=$('#v-ai'),af=$('.ask',AV);
af.addEventListener('submit',e=>{e.preventDefault();const i=$('input',af);if(!i.value.trim())return i.focus();if(!nq)return say('Саволҳои имрӯза тамом шуданд. Соати 00:00 боз 10 савол мегиред.');ask($('.ms',AV),i.value.trim(),1);i.value=''});
$('.cm',af).addEventListener('click',()=>location.hash='photo');
$('.sq',AV).addEventListener('click',e=>{const b=e.target.closest('.chip');if(b&&nq)ask($('.ms',AV),b.textContent,1)});
let guest=0;$('#v-main .gst form').addEventListener('submit',e=>{e.preventDefault();const i=$('input',e.target);if(!i.value.trim())return i.focus();if(guest++)return say('Меҳмон дар як рӯз як савол дорад. Сабти ном кунед ва 10 савол гиред.');ask($('#v-main .gst .ms'),i.value.trim());i.value=''});
for(const f of $$('#v-clubs .ask,#v-month .ask'))f.addEventListener('submit',e=>{e.preventDefault();const i=$('input',f);if(!i.value.trim())return i.focus();const box=f.parentNode,m=$('.mgs,.ms',box)||f.previousElementSibling,c=m.lastElementChild.cloneNode(true);const av=$('.av',c),nb=$('b',c),p=$('p',c);if(av)av.textContent='Ф';if(nb)nb.textContent='Фирӯза К.';if(p)p.textContent=i.value.trim();m.append(c);i.value=''});
const PV=$('#v-photo .gc'),pi=$('input',PV);$('.btn',PV).addEventListener('click',e=>{e.preventDefault();const v=pi.value.replace(/[^0-9]/g,'');say(!v?'Ҷавобро нависед':v==='6'?'Дуруст! 4 · 6 + 7 = 31':'Боз фикр кунед: аввал 7-ро ба тарафи рост баред')});

/* рейтинг */
const G=[['Мадина Сафарова',14,2460],['Далер Назаров',11,2130],['Сомон Ҷӯраев',9,1780],['Нигина Каримова',8,1520],['Умед Раҳимов',7,1310],['Лайло Каримова',6,1140]],W=[460,380,300,240,220,200];
$('#v-rating .nv0').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const g=b.textContent==='Умумӣ';[2,1,3].forEach(n=>$('#v-rating .p'+n+' strong').textContent=(g?G[n-1][2]:W[n-1])+' балл');const li=$$('.rk2 li');[3,4,5].forEach((n,i)=>$('b',li[i]).textContent=g?G[n][2]:W[n]);const m=$('.rk2 .me1');$('em',m).textContent=g?18:12;$('b',m).textContent=g?540:180});
/* дарахт, забон, бозор */
$('#v-tree .tm0 .chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){$('.tm0>b').textContent=b.textContent+':00';left=+b.textContent*60}});
const LV=$('#v-lang'),fc=$$('.chips',LV)[1];fc.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$('.fil u',LV).textContent=' '+b.textContent+' ';say(b.textContent==='cloud'?'Дуруст: абри сафед дар осмон':'Не. Дар осмон чӣ сафед аст?')});
$('.mc',LV).addEventListener('click',()=>say('Дар сайти тайёр микрофон кор мекунад ва AI талаффузро месанҷад'));
const mq=$('#q4'),mc=$$('.mkg>*');let mt='Ҳама';const mf=()=>mc.forEach(c=>{const t=c.textContent;c.hidden=!((mt==='Ҳама'||t.includes(mt)||(mt==='Фурӯш'&&t.includes('Маҷмӯъ')))&&(!mq.value||norm(t).includes(norm(mq.value))))});
$('.mw').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){mt=b.textContent;mf()}});mq.addEventListener('input',mf);
on('.mkg>*','click',e=>{e.preventDefault();location.hash='ad'});on('#v-market .nb','click',()=>location.hash='newad');

/* умумӣ */
document.addEventListener('change',e=>{const i=e.target;if(i.type==='radio')$$('input[type=radio]').filter(x=>x.name===i.name).forEach(x=>x.closest('label')?.classList.toggle('on',x.checked))});
document.addEventListener('submit',e=>e.preventDefault());
const YES=/^(Қабул кардан|Иҷозат додан|Иҷозат|Мемонад|Баргардондан|Пинҳон ва огоҳӣ)$/,NO=/^(Рад кардан|Не, ҳоло не|Пинҳон кардан|Не, мемонад|Бастани аккаунт|Хориҷ кардан|Бекор кардан|Фурӯхта шуд)$/;
document.addEventListener('click',e=>{const t=e.target;
  const c=t.closest('.chips .chip');if(c&&!c.closest('.kt,.sq'))press(c.closest('.chips'),c);
  const k=t.closest('.bk[data-k],.rd [data-k]');if(k){open=k.dataset.k;book(open)}
  if(t.closest('.ib')){mm.hidden=!mm.hidden;if(!mm.hidden)$('a',mm).focus();return}
  if(!mm.hidden&&(t.closest('.mm a')||!t.closest('.mm')))mm.hidden=true;
  const l=t.closest('.lg button');if(l&&!l.classList.contains('on'))return say('Забонҳои русӣ ва англисӣ дар сайти тайёр кор мекунанд');
  const pw=t.closest('.pw svg');if(pw){const i=pw.previousElementSibling;i.type=i.type==='password'?'text':'password';return}
  const b=t.closest('button');if(!b||b.disabled||b.closest('.chips,.rdr,.ply,.qz,.ts,.stp,.nb,.ask,.gc,.hero,.mt,.tp')||b.matches('.mc,.clr,.ib,.nb'))return;
  const x=b.textContent.trim();if(YES.test(x)||NO.test(x)){const r=b.parentNode;r.replaceChildren(el('b',YES.test(x)?'ok':'no1',x+': иҷро шуд'));return}
  say('Ин намуна аст. Дар сайти тайёр «'+(x||b.getAttribute('aria-label')||'тугма')+'» кор мекунад.')});
const all=$('#all');all.addEventListener('change',()=>location.hash=all.value);
function show(first){const h=location.hash.slice(1),v=V.includes(h)?h:'main';V.forEach(x=>$('#v-'+x).hidden=x!==v);all.value=v;mm.hidden=true;if(v==='reader')draw(),pop.hidden=at!==2;setP(v==='readernight'&&!calm.matches);if(first!==true)scrollTo(0,0)}
addEventListener('hashchange',show);addEventListener('resize',()=>{if(!RD.hidden&&!busy)draw()});show(true);requestAnimationFrame(t=>{lt=t;tick(t)});
}
