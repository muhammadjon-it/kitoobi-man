{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const D=JSON.parse($('#data').textContent),AGE=10;
const norm=s=>s.toLowerCase().replace(/[ғӣқӯҳҷё]/g,c=>({ғ:'г',ӣ:'и',қ:'к',ӯ:'у',ҳ:'х',ҷ:'ч',ё:'е'})[c]);
const cg=$('.cg'),cards=$$('.bk',cg),none=$('.none'),cnt=$('.cnt'),q=$('#q1'),sels=$$('.fl select');
let kt='Ҳама';
const press=(box,b)=>$$('.chip',box).forEach(c=>{const on=c===b;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});
function filter(){
  const t=norm(q.value.trim()),[cl,sub,lng,age]=sels.map(s=>s.selectedIndex?s.value:'');let n=0;
  for(const c of cards){const b=D[c.dataset.k];
    const ok=(!t||norm(b.t+' '+b.a).includes(t))&&(kt==='Ҳама'||(kt==='Дарсӣ')===b.d)&&(!cl||b.c==cl)&&(!sub||b.s===sub)&&(!lng||b.l===lng)&&(!age||parseInt(b.g)<=parseInt(age));
    c.hidden=!ok;n+=ok;}
  cnt.textContent=n+' китоб, аз рӯи алифбо';cnt.hidden=!n;none.hidden=!!n;
}
q.addEventListener('input',filter);sels.forEach(s=>s.addEventListener('change',filter));
$('.kt').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){kt=b.textContent;press($('.kt'),b);filter()}});
$('.clr').addEventListener('click',()=>{q.value='';sels.forEach(s=>s.selectedIndex=0);kt='Ҳама';press($('.kt'),$('.kt .chip'));filter();q.focus()});
$('.cls').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;press($('.cls'),b);
  const one=b.textContent==='1';$('.cb').hidden=!one;$('.em0').hidden=one});
const lock=(c,on,g)=>{c.classList.toggle('lk',on);$('.lb',c)?.remove();if(on){const s=document.createElement('span');s.className='lb';s.append($('#lk').content.cloneNode(true));$('.tile',c).append(s)}$('.age',c).textContent=g+(on?', ҳоло қулф':'')};
$('.ages').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;press($('.ages'),b);
  $$('.ab .bk').forEach(c=>{const g=D[c.dataset.k].g;lock(c,+b.textContent<parseInt(g),g)})});
const go=()=>{q.value=$('#q0').value;filter();location.hash='catalog'};
$('.hero form').addEventListener('submit',e=>{e.preventDefault();go()});
$('.hero form .btn').addEventListener('click',e=>{e.preventDefault();go()});
let open='zabon';
function book(k){const b=D[k],v=$('#v-book'),h=$('.bh',v);h.style.background=b.h;const im=$('.cv',h);im.src='img/c-'+k+'.webp';im.alt='Муқоваи «'+b.t+'»';
  $('h1',h).textContent=b.t;$('p',h).textContent=b.a;
  const fx=$$('.fx>div',h);[b.c||'',b.y,b.p||'',b.g].forEach((x,i)=>{fx[i].hidden=!x;$('b',fx[i]).textContent=x});
  const lk=parseInt(b.g)>AGE;const so=$('.soon',h);so._i??=$('svg',so);$('svg',so).replaceWith(lk?$('#lk').content.cloneNode(true):so._i);so.lastChild.textContent=lk?'Китоб барои '+b.g+', ҳоло қулф аст':'Хондан ба зудӣ мекушояд';
  const z=k==='zabon';$('.li',v).hidden=!z;$('.nc',v).hidden=z;const d=$$('.dl b',v);d[0].parentNode.hidden=!b.s;d[0].textContent=b.s;d[1].textContent=b.l;d[2].textContent=b.d?'Китоби дарсӣ':'Адабиёт';}
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-k]');if(c)open=c.dataset.k;else if(e.target.closest('.gr .btn'))open='zabon';
  if(c||e.target.closest('.gr .btn')){book(open)}
  if(e.target.closest('.ib')){e.stopPropagation();mm.hidden=!mm.hidden;if(!mm.hidden)$('a',mm).focus();return}
  if(!mm.hidden&&(e.target.closest('.mm a,.mx')||!e.target.closest('.mm')))mm.hidden=true;
  const l=e.target.closest('.lg button');if(l&&!l.classList.contains('on'))say('Забонҳои русӣ ва англисӣ дар сайти тайёр кор мекунанд');
  const pw=e.target.closest('.pw svg');if(pw){const i=pw.previousElementSibling;i.type=i.type==='password'?'text':'password'}
  if(e.target.closest('#v-profile .stk .btn:not(.t)'))say('Дар сайти тайёр дархост ба админ меравад');
});
const mm=$('.mm'),ts=$('.toast');let tm;
function say(t){ts.textContent=t;ts.hidden=false;clearTimeout(tm);tm=setTimeout(()=>ts.hidden=true,3500)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')mm.hidden=true});
const V=['main','catalog','book','login','register','profile','recover'];
function show(first){const h=location.hash.slice(1),v=V.includes(h)?h:'main';V.forEach(x=>$('#v-'+x).hidden=x!==v);if(v==='book')book(open);if(first!==true)scrollTo(0,0)}
addEventListener('hashchange',show);show(true);
}
