{
const B=[['alifbo','Алифбо','М. Лутфуллозода ва дигарон, 2025',1,6],['zabon','Забони модарӣ','А. Байзоев ва дигарон, 2024',1,6],['math','Математика','О. Шуайбова ва дигарон, 2023',1,6],['music','Суруд ва мусиқӣ','Ҷӯрахон Обидпур, 2025',1,6],['road','Қоидаҳои ҳаракат дар роҳ','Н. Зайниддинзода, Ҳ. Мунавваров, 2025',1,6],['hist','Таърихи халқи тоҷик','Китоби намунавӣ',6,12],['alg','Алгебра','Китоби намунавӣ',7,12],['chem','Химия','Китоби намунавӣ',8,12],['phys','Физика','Китоби намунавӣ',8,12],['bio','Биология','Китоби намунавӣ',9,12],['astro','Астрономия','Китоби намунавӣ',11,12],['rubai','Рубоиёт','Умари Хайём',0,16]];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],im=k=>`img/b-${k}.webp`;
const planks=['#ff7650','#0f9ea6','#ffb520','#2453dc','#d62a4c','#2a9a5f'];
// раф
function shelf(n){$$('[data-keys] button').forEach((b,i)=>{b.classList.toggle('on',i===n-1);b.setAttribute('aria-pressed',i===n-1);});$('[data-shelf-title]').textContent='Рафи синфи '+n;const L=B.filter(b=>b[3]===n);
$('[data-stage]').innerHTML=L.length?`<div class="sh" style="--p:${planks[n%6]};--n:${L.length}">`+L.map(b=>`<a class="cell" href="#kitob"><div class="shelf" style="padding:0 9%"><img src="${im(b[0])}" alt="Муқоваи «${b[1]}»"></div><div class="plank" style="border-radius:0"></div><div class="cap" style="padding:20px 14px 0 9%"><div style="padding:0"><b>${b[1]}</b><span>${b[2]}</span><span class="age">${b[4]}+</span></div></div></a>`).join('')+'</div>':`<div class="none"><img src="img/girl.webp" alt=""><div>Китобҳои синфи ${n} ба наздикӣ илова мешаванд.<br><button class="btn y" data-go="1" style="margin-top:18px">Рафи синфи 1</button></div></div>`;}
$('[data-keys]').onclick=e=>{const b=e.target.closest('button');if(b)shelf(+b.textContent);};
$('[data-stage]').onclick=e=>{if(e.target.closest('[data-go]'))shelf(1);};
// ҷустуҷӯ: ғ→г, ӣ→и, қ→к, ӯ→у, ҳ→х, ҷ→ч
const map={'ғ':'г','ӣ':'и','қ':'к','ӯ':'у','ҳ':'х','ҷ':'ч','ё':'е'},nz=s=>s.toLowerCase().replace(/[ғӣқӯҳҷё]/g,c=>map[c]);
function find(){const q=nz($('[data-q]').value.trim());const L=q?B.map(b=>[b,nz(b[1]).indexOf(q),nz(b[2]).indexOf(q)]).filter(x=>x[1]>=0||x[2]>=0).slice(0,3):[];
$('[data-res]').innerHTML=L.length?L.map(([b,i])=>`<a href="#sinfho" data-g="${b[3]}"><img src="${im(b[0])}" alt=""><div><b>${i<0?b[1]:b[1].slice(0,i)+'<mark>'+b[1].slice(i,i+q.length)+'</mark>'+b[1].slice(i+q.length)}</b><span>${b[2]}</span></div><span class="age" style="margin:0!important">${b[4]}+</span></a>`).join(''):`<div style="font-weight:700;font-size:22px">${q?'Чунин китоб ёфт нашуд. Номи дигарро санҷ.':'Номи китоб ё муаллифро навис.'}</div>`;}
$('[data-q]').oninput=find;$('[data-res]').onclick=e=>{const a=e.target.closest('[data-g]');if(a&&+a.dataset.g)shelf(+a.dataset.g);};find();
$('.op form').onsubmit=e=>{e.preventDefault();$('[data-q]').value=$('.op input').value;find();$('#justuju').scrollIntoView({behavior:'smooth'});};
// синну сол
$('[data-age]').oninput=e=>{const v=+e.target.value;$('[data-agev]').textContent=v;$$('[data-ages]>div').forEach(d=>d.classList.toggle('no',v<+d.dataset.min));};
// бобҳо ва тугмаҳои намунавӣ
let tt;const toast=m=>{let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t);}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,4200);};
$$('[data-demo]').forEach(b=>b.onclick=e=>{e.preventDefault();toast('Ин намунаи дизайн аст. Ин саҳифа дар сайти ҳақиқӣ кушода мешавад.');});
// баромадан аз зина
const still=matchMedia('(prefers-reduced-motion:reduce)'),track=$('.climb'),cv=$('.pin canvas'),cx=cv.getContext('2d'),N=73;let set='',F=[],cur=-1,cls=0;
const url=(s,i)=>`f/${s}${String(i).padStart(2,'0')}.webp`;
function load(){const s=innerWidth/innerHeight<.85?'u':'t';if(s===set)return;set=s;F=[];cur=-1;const ord=[];for(const st of [8,4,2,1])for(let i=0;i<N;i+=st)if(!ord.includes(i))ord.push(i);let k=0;const go=()=>{if(k>=ord.length||set!==s)return;const i=ord[k++],g=new Image();g.onload=()=>{F[i]=g;cur=-1;paint();go();};g.onerror=go;g.src=url(s,i);};for(let q=0;q<5;q++)go();}
function size(){const d=Math.min(devicePixelRatio||1,2);cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d;cur=-1;}
let req=0;const paint=()=>{if(!req)req=requestAnimationFrame(draw);};
function draw(){req=0;const r=track.getBoundingClientRect(),len=r.height-innerHeight;const p=still.matches?0:Math.max(0,Math.min(1,-r.top/len));const want=Math.round(p*(N-1));let i=want;for(let d=0;d<N;d++){if(F[want-d]){i=want-d;break;}if(F[want+d]){i=want+d;break;}}
const g=F[i];cv.style.opacity=p<.004?0:1;if(g&&i!==cur){cur=i;const W=cv.width,H=cv.height,s=Math.max(W/g.width,H/g.height);const e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},ax=set==='u'?.5:.15*e(i/7)+.6*e((i-58)/13);cx.drawImage(g,(W-g.width*s)*ax,(H-g.height*s)/2,g.width*s,g.height*s);}
const o=Math.max(0,1-p/.05);$('.op').style.opacity=o;$('.op').style.visibility=o?'visible':'hidden';const c=Math.min(11,Math.round(Math.min(10,p*11))+1);$('.now').classList.toggle('on',p>.07);if(c!==cls){cls=c;$('.now .n').textContent=c;const n=B.filter(b=>b[3]===c);$('.now p').textContent=n.length?n.slice(0,2).map(b=>b[1]).join(', ')+(n.length>2?` ва боз ${n.length-2}`:''):'Китобҳо ба наздикӣ';$('.now .btn').textContent='Рафи синфи '+c;$$('.jump button').forEach((b,k)=>{b.classList.toggle('on',k===c-1);});}}
$('.jump').innerHTML=Array.from({length:11},(_,i)=>`<button aria-label="Ба синфи ${i+1}">${i+1}</button>`).join('');
$('.jump').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=+b.textContent;if(still.matches){shelf(n);$('#sinfho').scrollIntoView();return;}const len=track.offsetHeight-innerHeight;scrollTo({top:track.offsetTop+len*(n===1?0:(n-1)/11+.012),behavior:'smooth'});};
$('.now .btn').onclick=e=>{e.preventDefault();shelf(cls);$('#sinfho').scrollIntoView({behavior:'smooth'});};
addEventListener('scroll',paint,{passive:true});addEventListener('resize',()=>{load();size();paint();});still.addEventListener('change',paint);load();size();draw();
}
