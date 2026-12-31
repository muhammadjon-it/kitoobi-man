{
const B=[['alifbo','Алифбо','М. Лутфуллозода ва дигарон, 2025',1,6],['zabon','Забони модарӣ','А. Байзоев ва дигарон, 2024',1,6],['math','Математика','О. Шуайбова ва дигарон, 2023',1,6],['music','Суруд ва мусиқӣ','Ҷӯрахон Обидпур, 2025',1,6],['road','Қоидаҳои ҳаракат дар роҳ','Н. Зайниддинзода, Ҳ. Мунавваров, 2025',1,6],['hist','Таърихи халқи тоҷик','Китоби намунавӣ',6,12],['alg','Алгебра','Китоби намунавӣ',7,12],['chem','Химия','Китоби намунавӣ',8,12],['phys','Физика','Китоби намунавӣ',8,12],['bio','Биология','Китоби намунавӣ',9,12],['astro','Астрономия','Китоби намунавӣ',11,12],['rubai','Рубоиёт','Умари Хайём. Китоби намунавӣ',0,12],['ghul','Ғуломон','Садриддин Айнӣ. Китоби намунавӣ',0,16]];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],im=k=>`img/b-${k}.webp`;
// раф
function shelf(n){$$('[data-keys] button').forEach((b,i)=>{b.classList.toggle('on',i===n-1);b.setAttribute('aria-pressed',i===n-1);});$('[data-shelf-title]').textContent='Рафи синфи '+n;const L=B.filter(b=>b[3]===n);
$('[data-stage]').innerHTML=L.length?`<div class="sh${L.length<5?' few':''}" style="--n:${L.length}">`+L.map(b=>`<a class="cell" href="#kitob"><div class="shelf"><img src="${im(b[0])}" alt="Муқоваи «${b[1]}»"></div><div class="plank"></div><div class="cap"><div><b>${b[1]}</b><span>${b[2]}</span><span class="age">${b[4]}+</span></div></div></a>`).join('')+'</div>':`<div class="none"><div>Китобҳои синфи ${n} ба наздикӣ илова мешаванд.<br><button class="btn n" data-go="1" style="margin-top:20px">Рафи синфи 1</button></div></div>`;}
$('[data-keys]').onclick=e=>{const b=e.target.closest('button');if(b)shelf(+b.textContent);};
$('[data-stage]').onclick=e=>{if(e.target.closest('[data-go]'))shelf(1);};
// ҷустуҷӯ: ғ→г, ӣ→и, қ→к, ӯ→у, ҳ→х, ҷ→ч
const map={'ғ':'г','ӣ':'и','қ':'к','ӯ':'у','ҳ':'х','ҷ':'ч','ё':'е'},nz=s=>s.toLowerCase().replace(/[ғӣқӯҳҷё]/g,c=>map[c]);
function find(){const q=nz($('[data-q]').value.trim());const L=q?B.map(b=>[b,nz(b[1]).indexOf(q),nz(b[2]).indexOf(q)]).filter(x=>x[1]>=0||x[2]>=0).slice(0,3):[];
$('[data-res]').innerHTML=L.length?L.map(([b,i])=>`<a href="#sinfho" data-g="${b[3]}"><img src="${im(b[0])}" alt=""><div><b>${i<0?b[1]:b[1].slice(0,i)+'<mark>'+b[1].slice(i,i+q.length)+'</mark>'+b[1].slice(i+q.length)}</b><span>${b[2]}</span></div><span class="age">${b[4]}+</span></a>`).join(''):`<div style="font-weight:500;font-size:21px">${q?'Чунин китоб ёфт нашуд. Номи дигарро санҷ.':'Номи китоб ё муаллифро навис.'}</div>`;}
$('[data-q]').oninput=find;$('[data-res]').onclick=e=>{const a=e.target.closest('[data-g]');if(a&&+a.dataset.g)shelf(+a.dataset.g);};find();
$$('.climb .sf').forEach(f=>f.onsubmit=e=>{e.preventDefault();$('[data-q]').value=f.querySelector('input').value;find();$('#justuju').scrollIntoView({behavior:'smooth'});});
// синну сол
$('[data-age]').oninput=e=>{const v=+e.target.value;$('[data-agev]').textContent=v;$$('[data-ages]>div').forEach(d=>d.classList.toggle('no',v<+d.dataset.min));};
// бобҳо ва тугмаҳои намунавӣ
let tt;const toast=m=>{let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t);}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,4200);};
$$('[data-demo]').forEach(b=>b.onclick=e=>{e.preventDefault();toast('Ин намунаи дизайн аст. Ин саҳифа дар сайти ҳақиқӣ кушода мешавад.');});
// аз раф ба даст: наздик шудан, гардиш, кушодан
const still=matchMedia('(prefers-reduced-motion:reduce)'),track=$('.climb'),st=$('.pin .st'),tx=$('.pin .tx'),fm=$('.pin>.sf'),sty=$('.sty'),cv=$('.sty canvas'),cx=cv.getContext('2d'),N=40,F=[];let cur=-1,req=0;
const ord=[];for(const q of [8,4,2,1])for(let i=0;i<N;i+=q)if(!ord.includes(i))ord.push(i);let k=0;const go=()=>{if(k>=N)return;const i=ord[k++],g=new Image();g.onload=()=>{F[i]=g;cur=-1;paint();go();};g.onerror=go;g.src=`f/o${i}.webp`;};
const paint=()=>{if(!req)req=requestAnimationFrame(draw);},cl=x=>Math.min(1,Math.max(0,x)),e=x=>{x=cl(x);return x*x*(3-2*x)};
function draw(){req=0;if(still.matches){st.style.transform='';sty.style.visibility='hidden';return;}const r=track.getBoundingClientRect(),p=cl(-(r.top-76)/(r.height-innerHeight));
const z=e(p/.3);st.style.transform=`scale(${1+z*2.6})`;const o=1-cl(p/.09);tx.style.opacity=fm.style.opacity=o;tx.style.visibility=fm.style.visibility=o?'visible':'hidden';const a=cl((p-.16)/.08);cv.style.opacity=cl((p-.22)/.06);sty.style.opacity=a;sty.style.visibility=a?'visible':'hidden';
const t=cl((p-.26)/.6),w=Math.round(t*(N-1));let i=w;for(let d=0;d<N;d++){if(F[w-d]){i=w-d;break;}if(F[w+d]){i=w+d;break;}}if(F[i]&&i!==cur){cur=i;cx.clearRect(0,0,968,704);cx.drawImage(F[i],0,0);}
sty.querySelectorAll('.h2 span').forEach((s,n)=>s.classList.toggle('on',t>=[0,.3,.72][n]));}
addEventListener('scroll',paint,{passive:true});addEventListener('resize',paint);still.addEventListener('change',paint);for(let q=0;q<5;q++)go();draw();
}
