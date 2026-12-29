// Прототипи дизайн: ҳеҷ чиз ба сервер намеравад ва нигоҳ дошта намешавад.
const APP = document.documentElement.dataset.kind === 'app';
const P = new URLSearchParams(location.search);
const S = {role:P.get('role')||'guest',l:P.get('lang')||'tg',q:'',grade:null,cat:'',subj:'',blang:'',age:'',sheet:false,menu:false,saved:new Set(),note:'',reqSent:false,reqs:[{n:'Мадина Раҳимова',a:'15.03.2012',b:'15.03.2011',r:'Солро хато навиштам'}],file:null,chs:[],d:{}};
const LI = {tg:0,ru:1,en:2};
const t = (k,v={}) => T[k][LI[S.l]].replace(/\{(\w)\}/g,(_, x)=>v[x]);
const nm = o => o ? o[LI[S.l]] : '';
const h = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const FOLD = {'ғ':'г','ӣ':'и','қ':'к','ӯ':'у','ҳ':'х','ҷ':'ч','ё':'е','й':'и'};
const norm = s => s.toLowerCase().replace(/[ғӣқӯҳҷёй]/g,c=>FOLD[c]).replace(/\s+/g,' ').trim();
const myAge = () => S.role==='reader' ? 14 : 99;
const locked = b => S.role==='reader' && myAge()<b.age;
const book = id => BOOKS.find(b=>b.id===id);
const list = () => BOOKS.filter(b=>b.status==='pub'&&(!S.q||norm(b.title+' '+b.author).includes(norm(S.q)))&&(!S.grade||b.grade===S.grade)&&(!S.cat||b.cat===S.cat)&&(!S.subj||b.subj===S.subj)&&(!S.blang||b.lang===S.blang)&&(!S.age||b.age===+S.age)).sort((a,b)=>a.title.localeCompare(b.title,'ru')||(a.grade||0)-(b.grade||0));
const IC = {
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',book:'<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',
 down:'<path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',check:'<path d="m5 12 5 5 9-10"/>',sliders:'<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',plus:'<path d="M12 5v14M5 12h14"/>',file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>'};
const ic = (n,s=22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const page = b => b.img ? `<img class="pg" src="covers/${b.id}.jpg" alt="">` : `<div class="pg pgs"><small>${h(b.author)}</small><b>${h(b.title)}</b>${b.grade?`<i>${b.grade}</i>`:''}</div>`;
const meta = b => [b.grade?t('gr',{n:b.grade}):nm(CATS[b.cat]),nm(LANGN[b.lang]),b.year].join(' · ');
const stand = b => `<span class="stand c-${b.c} ${locked(b)?'is-locked':''}">${page(b)}${locked(b)?`<span class="lk">${ic('lock',20)} ${t('locked',{n:b.age})}</span>`:''}</span>`;
const tile = b => `<a class="tile" href="#/book/${b.id}">${stand(b)}<span class="tx"><b>${h(b.title)}</b>${b.author?`<span class="au">${h(b.author)}</span>`:''}<span>${[b.grade?t('gr',{n:b.grade}):'',nm(SUBJ[b.subj])||nm(CATS[b.cat])].filter(Boolean).join(' · ')}</span><span>${nm(LANGN[b.lang])} · ${b.year} · <strong>${b.age}+</strong></span>${APP&&S.saved.has(b.id)?`<span class="svd">${ic('check',16)} ${t('dled')}</span>`:''}</span></a>`;
const opt = (o,cur,lab) => `<option value="">${lab}</option>`+Object.entries(o).map(([k,v])=>`<option value="${k}" ${String(cur)===k?'selected':''}>${Array.isArray(v)?nm(v):v}</option>`).join('');
const AGES = {6:'6+',12:'12+',16:'16+',18:'18+'};
const langSel = id => `<label class="langs"><span class="vh">${t('sl')}</span><select data-f="l" id="${id}">${[['tg','Тоҷикӣ'],['ru','Русский'],['en','English']].map(([k,v])=>`<option value="${k}" ${S.l===k?'selected':''}>${v}</option>`).join('')}</select></label>`;
const nums = () => `<div class="nums" role="group" aria-label="${t('grade')}"><span class="numl">${t('grade')}</span><div class="numr">${Array.from({length:11},(_,i)=>i+1).map(n=>`<button data-a="grade" data-v="${n}" aria-pressed="${S.grade===n}" aria-label="${t('gr',{n})}">${n}<svg class="ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M58 6C28 0 5 22 6 52c1 30 24 44 48 42 27-2 42-24 40-48C92 20 70 5 42 10"/></svg></button>`).join('')}</div></div>`;
const searchBox = () => `<label class="search">${ic('search',24)}<span class="vh">${t('ph')}</span><input id="q" type="search" autocomplete="off" placeholder="${t('ph')}" value="${h(S.q)}"></label>`;
const nf = () => [S.subj,S.blang,S.age].filter(Boolean).length;
const cats = () => `<div class="cats" role="group" aria-label="${t('cat')}">${[['',t('all')],...Object.entries(CATS).map(([k,v])=>[k,nm(v)])].map(([k,v])=>`<button data-a="cat" data-v="${k}" aria-pressed="${S.cat===k}">${v}</button>`).join('')}</div>`;
const sels = () => `<div class="sels"><label><span>${t('subject')}</span><select data-f="subj">${opt(SUBJ,S.subj,t('all'))}</select></label><label><span>${t('lang')}</span><select data-f="blang">${opt(LANGN,S.blang,t('all'))}</select></label><label><span>${t('age')}</span><select data-f="age">${opt(AGES,S.age,t('all'))}</select></label></div>`;
const results = () => {const r=list();const any=S.q||S.grade||S.cat||nf();
 return `<div class="count"><p aria-live="polite">${t('found',{n:r.length})}</p>${any?`<button class="lnk" data-a="clear">${t('clear')}</button>`:''}</div>`+(r.length?`<div class="grid">${r.map(tile).join('')}</div>`:`<div class="empty"><h2>${t('none')}</h2><p>${t('noneD')}</p><button class="btn" data-a="clear">${t('clear')}</button></div>`);};
const fld = (id,lab,o={}) => `<div class="fld" data-e="${id}"><label for="${id}">${lab}</label><input id="${id}" name="${id}" type="${o.type||'text'}" value="${h(o.v)}" ${o.ac?`autocomplete="${o.ac}"`:''} ${o.im?`inputmode="${o.im}"`:''} ${o.ph?`placeholder="${o.ph}"`:''}>${o.hint?`<small>${o.hint}</small>`:''}<p class="err" id="${id}-e"></p></div>`;
const dob = pre => `<fieldset class="fld dob" data-e="${pre}"><legend>${t('dob')}</legend><div><input id="${pre}d" inputmode="numeric" maxlength="2" placeholder="${t('day')}" aria-label="${t('day')}"><select id="${pre}m" aria-label="${t('mon')}"><option value="">${t('mon')}</option>${MONTHS[S.l].map((m,i)=>`<option value="${i+1}">${m}</option>`).join('')}</select><input id="${pre}y" inputmode="numeric" maxlength="4" placeholder="${t('yr')}" aria-label="${t('yr')}"></div>`;
const V = {
 book(id){const b=book(id);if(!b||(b.status!=='pub'&&S.role!=='owner'))return `<div class="wrap empty"><h1 tabindex="-1">${t('notfound')}</h1><a class="btn" href="#/">${t('back')}</a></div>`;
  const act = S.role==='guest'?`<div class="act"><a class="btn big" href="#/login">${t('toread')}</a></div>`:locked(b)?`<div class="act shut">${ic('lock',28)}<div><b>${t('lockT',{n:b.age})}</b><p>${t('lockD',{n:b.age})}</p></div></div>`:`<div class="act"><p class="soon">${ic('book',24)} ${t('soon')}</p>${APP?(S.saved.has(b.id)?`<p class="svd">${ic('check')} ${t('dled')}</p>`:`<button class="btn big" data-a="save" data-v="${b.id}">${ic('down')} ${t('dl')}</button>`):''}</div>`;
  return `<article class="bk"><div class="bkc c-${b.c}">${page(b)}</div><div class="bkt"><a class="lnk bck" href="#/">${ic('back',20)} ${t('back')}</a><h1 tabindex="-1">${h(b.title)}</h1><p class="by">${h(b.author)}</p>${act}<dl>${[[t('grade'),b.grade],[t('subject'),nm(SUBJ[b.subj])],[t('cat'),nm(CATS[b.cat])],[t('lang'),nm(LANGN[b.lang])],[t('year'),b.year],[t('age'),b.age+'+'],[t('pages'),b.pages]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><section><h2>${t('chapters')}</h2>${b.ch.length?`<ol class="toc">${b.ch.map(c=>`<li><span>${h(c[0])}</span><span>${c[1]}</span></li>`).join('')}</ol>`:`<p class="mut">${t('noch')}</p>`}</section><section><h2>${t('hist')}</h2><p class="ver"><b>29.12.2026</b> ${t('first')}</p></section></div></article>`;},
 login:()=>auth(t('loginT'),`<form data-form="login" novalidate>${fld('contact',t('contact'),{ac:'username',ph:'90 123 45 67'})}${fld('pass',t('pass'),{type:'password',ac:'current-password'})}<button class="btn big">${t('login')}</button></form><p class="alt"><a href="#/recover">${t('forgot')}</a></p><p class="alt">${t('nohave')} <a href="#/register">${t('reg')}</a></p>`),
 register:()=>auth(t('regT'),`<form data-form="register" novalidate><div class="two">${fld('name',t('name'),{ac:'given-name'})}${fld('sur',t('sur'),{ac:'family-name'})}</div>${dob('dob')}<small>${t('dobH')}</small><p class="err" id="dob-e"></p></fieldset>${fld('contact',t('contact'),{ac:'username',ph:'90 123 45 67'})}${fld('pass',t('pass'),{type:'password',ac:'new-password',hint:t('passH')})}<div class="fld"><label for="rl">${t('sl')}</label>${langSel('rl')}</div><button class="btn big">${t('mk')}</button></form><p class="alt">${t('have')} <a href="#/login">${t('login')}</a></p>`),
 recover:()=>S.code?auth(t('codeT'),`<p>${t('codeD')}</p><form data-form="code" novalidate>${fld('code',t('code'),{im:'numeric',ac:'one-time-code'})}${fld('pass',t('npass'),{type:'password',ac:'new-password',hint:t('passH')})}<button class="btn big">${t('save')}</button></form>`):auth(t('recT'),`<p>${t('recD')}</p><form data-form="recover" novalidate>${fld('contact',t('contact'),{ac:'username',ph:'90 123 45 67'})}<button class="btn big">${t('send')}</button></form><p class="alt"><a href="#/login">${t('login')}</a></p>`),
 me(){if(S.role==='guest')return `<div class="wrap empty"><h1 tabindex="-1">${t('guestT')}</h1><p>${t('guestD')}</p><a class="btn big" href="#/register">${t('reg')}</a><a class="btn ghost big" href="#/login">${t('login')}</a></div>`;
  const o=S.role==='owner';return `<div class="wrap prof"><h1 tabindex="-1">${o?'Муҳаммад':'Мадина Раҳимова'}</h1><dl><div><dt>${t('contact')}</dt><dd>+992 90 000 00 00</dd></div><div><dt>${t('dob')}</dt><dd>${o?'01.01.2000':'15.03.2012'}</dd></div><div><dt>${t('sl')}</dt><dd>${langSel('pl')}</dd></div></dl>${o?`<a class="btn" href="#/owner">${t('mng')}</a>`:S.reqSent?`<p class="info">${t('sent')}</p>`:`<details class="chg"><summary>${t('chg')}</summary><p>${t('chgD')}</p><form data-form="chg" novalidate>${dob('nd')}<p class="err" id="nd-e"></p></fieldset>${fld('reason',t('reason'))}<button class="btn">${t('send')}</button></form></details>`}<button class="lnk" data-a="out">${t('out')}</button></div>`;},
 saved(){const r=BOOKS.filter(b=>S.saved.has(b.id));return `<div class="wrap"><h1 tabindex="-1">${t('saved')}</h1>${r.length?`<div class="grid">${r.map(tile).join('')}</div>`:`<div class="empty"><h2>${t('nosave')}</h2><p>${t('nosaveD')}</p><a class="btn" href="#/">${t('open')}</a></div>`}</div>`;},
 owner(sub,id){if(S.role!=='owner')return V.login();
  const tabs=`<nav class="otabs"><a href="#/owner" ${!sub?'aria-current="page"':''}>${t('books')}</a><a href="#/owner/requests" ${sub==='requests'?'aria-current="page"':''}>${t('reqs')}${S.reqs.length?` <b>${S.reqs.length}</b>`:''}</a><a href="#/owner/admins" ${sub==='admins'?'aria-current="page"':''}>${t('admins')}</a></nav>`;
  if(sub==='new'||sub==='edit')return editor(sub==='edit'?book(id):null);
  if(sub==='requests')return `<div class="wrap own"><h1 tabindex="-1">${t('mng')}</h1>${tabs}${S.reqs.length?S.reqs.map((r,i)=>`<div class="rq"><h2>${r.n}</h2><p><span>${t('was')}</span> ${r.a}</p><p><span>${t('want')}</span> <b>${r.b}</b></p><p><span>${t('reason')}</span> ${r.r}</p><div class="row"><button class="btn" data-a="rq" data-v="${i}">${t('allow')}</button><button class="btn ghost" data-a="rq" data-v="${i}">${t('deny')}</button></div></div>`).join(''):`<div class="empty"><h2>${t('noreq')}</h2><p>${t('noreqD')}</p></div>`}</div>`;
  if(sub==='admins')return `<div class="wrap own"><h1 tabindex="-1">${t('mng')}</h1>${tabs}<h2>${t('noadm')}</h2><p class="mut">${t('admD')}</p><form data-form="adm" class="inl" novalidate>${fld('contact',t('contact'))}<button class="btn">${t('find')}</button></form></div>`;
  return `<div class="wrap own"><div class="ohd"><h1 tabindex="-1">${t('mng')}</h1><a class="btn" href="#/owner/new">${ic('plus',20)} ${t('addbook')}</a></div>${tabs}<ul class="ob">${BOOKS.filter(b=>!b.sample).map(b=>`<li><span class="mini c-${b.c}">${page(b)}</span><div><b>${h(b.title)}</b><span class="mut">${meta(b)}</span></div><span class="st st-${b.status}">${t('st_'+b.status)}</span><span class="row">${b.status==='draft'?`<a class="btn sm" href="#/owner/edit/${b.id}">${t('cont')}</a>`:`<a class="btn ghost sm" href="#/owner/edit/${b.id}">${t('edit')}</a><button class="btn ghost sm" data-a="vis" data-v="${b.id}">${b.status==='pub'?t('hide'):t('pub')}</button>`}</span></li>`).join('')}</ul></div>`;},
};
const auth = (title,body) => `<div class="auth"><div class="abd" aria-hidden="true"><span class="fan"><img src="covers/b2.jpg" alt=""><img src="covers/b1.jpg" alt=""><img src="covers/b6.jpg" alt=""></span></div><div class="af"><a class="lnk bck" href="#/">${ic('back',20)} ${t('back')}</a><h1 tabindex="-1">${title}</h1>${body}</div></div>`;
const sel = (id,lab,o,cur) => `<div class="fld" data-e="${id}"><label for="${id}">${lab}</label><select id="${id}">${opt(o,cur,'')}</select><p class="err" id="${id}-e"></p></div>`;
function editor(b){const key=b?b.id:'new';if(S.d.key!==key){S.d={key,chok:false,perm:false};S.file=b?b.title+'.pdf':null;S.chs=b?b.ch.map(c=>[...c]):[];}
 const G=Object.fromEntries(Array.from({length:11},(_,i)=>[i+1,String(i+1)]));
 return `<div class="wrap ed"><a class="lnk bck" href="#/owner">${ic('back',20)} ${t('mng')}</a><h1 tabindex="-1">${b?h(b.title):t('addbook')}</h1><div class="edg"><div class="ecv ${b?'c-'+b.c:''}">${b?page(b):ic('file',56)}<label class="btn ${b?'ghost':''}">${b?t('newver'):t('pick')}<input class="vh" type="file" id="pdf" accept="application/pdf"></label><p class="fn">${S.file?h(S.file):t('pickD')}</p><p class="err" id="pdf-e"></p></div><div><section><h2>${t('s_data')}</h2>${fld('title',t('title'),{v:b?.title})}${fld('author',t('author'),{v:b?.author})}<div class="two">${fld('year',t('year'),{v:b?.year,im:'numeric'})}${sel('eage',t('age'),AGES,b?.age)}${sel('ecat',t('cat'),CATS,b?.cat)}${sel('elang',t('lang'),LANGN,b?.lang)}${sel('egrade',t('grade'),G,b?.grade)}${sel('esubj',t('subject'),SUBJ,b?.subj)}</div></section><section><h2>${t('s_ch')}</h2>${S.file?`<p class="mut">${t('chD')}</p><div class="chs">${S.chs.map((c,i)=>`<div><input value="${h(c[0])}" data-c="${i}" data-k="0" aria-label="${t('title')}"><input value="${c[1]}" data-c="${i}" data-k="1" inputmode="numeric" aria-label="${t('page')}"><button data-a="chdel" data-v="${i}" aria-label="${t('del')}: ${h(c[0])}">${ic('x',18)}</button></div>`).join('')}</div><button class="lnk" data-a="chadd">${ic('plus',18)} ${t('addch')}</button><label class="ck"><input type="checkbox" data-ck="chok" ${S.d.chok?'checked':''}> ${t('chok')}</label>`:`<p class="mut">${t('ch0')}</p>`}</section><section class="pubs"><label class="ck"><input type="checkbox" data-ck="perm" ${S.d.perm?'checked':''}> ${t('perm')}</label><div class="need" id="need" role="status"></div><div class="row"><button class="btn big" data-a="publish" data-v="${key}">${b&&b.status==='pub'?t('save'):t('pub')}</button><button class="btn ghost big" data-a="todraft">${t('sdraft')}</button></div></section></div></div></div>`;}
const root = document.getElementById('root');
function render(keep){const [r,a,b]=location.hash.replace(/^#\/?/,'').split('/');const on=document.activeElement?.id;
 S.route=r||'';document.documentElement.lang=S.l;
 const body = !r?V_home():r==='book'?V.book(a):r==='profile'?V.me():r==='owner'?V.owner(a,b):(V[r]||(()=>V.book('')))();
 root.innerHTML = shell(body,r||'');
 document.title=(root.querySelector('main h1')?.textContent||t('brand'))+' | '+t('brand');
 if(keep&&on)document.getElementById(on)?.focus({preventScroll:true});
 const p=root.querySelector('.numr [aria-pressed="true"]');if(p)p.parentNode.scrollLeft=p.offsetLeft-p.parentNode.clientWidth/2+p.offsetWidth/2;}
function part(){const el=document.getElementById('res');if(!el)return render();el.innerHTML=results();
 document.querySelectorAll('.numr button').forEach(x=>x.setAttribute('aria-pressed',S.grade===+x.dataset.v));
 document.querySelectorAll('.cats button').forEach(x=>x.setAttribute('aria-pressed',S.cat===x.dataset.v));
 document.querySelectorAll('.fcount').forEach(x=>x.textContent=nf()?` (${nf()})`:'');
 document.querySelectorAll('.showb').forEach(x=>x.textContent=t('show',{n:list().length}));
 document.querySelectorAll('[data-chip]').forEach(x=>x.setAttribute('aria-pressed',String(S[x.dataset.chip])===x.dataset.v));
 document.querySelectorAll('.sels select').forEach(x=>x.value=S[x.dataset.f]);const q=document.getElementById('q');if(q&&q.value!==S.q)q.value=S.q;}
const okContact = v => /^\S+@\S+\.\S+$/.test(v)||/^\+?\d{9,15}$/.test(v.replace(/[\s()-]/g,''));
function err(id,k){const e=document.getElementById(id+'-e');if(!e)return;e.textContent=k?t(k):'';const w=e.closest('.fld,.ecv');w?.classList.toggle('bad',!!k);w?.querySelectorAll('input,select').forEach(i=>{i.setAttribute('aria-invalid',!!k);i.setAttribute('aria-describedby',id+'-e');});}
const val = id => document.getElementById(id)?.value.trim()||'';
function goodDob(p){const d=+val(p+'d'),m=+val(p+'m'),y=+val(p+'y');const x=new Date(y,m-1,d);return y>1900&&x.getMonth()===m-1&&x.getDate()===d&&x<new Date();}
function check(rules){let first;for(const [id,k] of rules){err(id,k);if(k&&!first)first=id;}if(first)document.querySelector(`[data-e="${first}"] input,[data-e="${first}"] select`)?.focus();return !first;}
const need = ids => ids.map(i=>[i,val(i)?'':'e_req']);
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.form;
 const c=['contact',!val('contact')?'e_req':okContact(val('contact'))?'':'e_contact'];const p=['pass',val('pass').length<8?'e_pass':''];
 if(f==='login'&&check([c,['pass',val('pass')?'':'e_req']])){S.role='reader';go('');}
 if(f==='register'&&check([...need(['name','sur']),['dob',goodDob('dob')?'':'e_dob'],c,p])){S.role='reader';S.note='minor';go('');}
 if(f==='recover'&&check([c])){S.code=true;render();focusH();}
 if(f==='code'&&check([...need(['code']),p])){S.code=false;S.role='reader';go('');}
 if(f==='chg'&&check([['nd',goodDob('nd')?'':'e_dob'],...need(['reason'])])){S.reqSent=true;render();}
 if(f==='adm'){check([c])&&err('contact','nop');}});
const go = r => {if(location.hash==='#/'+r)render();else location.hash='#/'+r;};
const focusH = () => root.querySelector('main h1')?.focus({preventScroll:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){if(S.menu&&!e.target.closest('.mnu')){S.menu=false;render();}return;}const a=b.dataset.a,v=b.dataset.v;
 if(a==='grade'){S.grade=S.grade===+v?null:+v;part();}
 if(a==='cat'){S.cat=v;part();}
 if(a==='chip'){const k=b.dataset.chip;S[k]=S[k]===v?'':v;part();}
 if(a==='clear'){Object.assign(S,{q:'',grade:null,cat:'',subj:'',blang:'',age:''});part();document.getElementById('q')?.focus({preventScroll:true});}
 if(a==='sheet'){S.sheet=!S.sheet;render();(S.sheet?root.querySelector('.sheet button'):root.querySelector('[data-a=sheet]'))?.focus({preventScroll:true});}
 if(a==='menu'){S.menu=!S.menu;render();root.querySelector('[data-a=menu]')?.focus();}
 if(a==='note'){S.note='';render();}
 if(a==='out'){S.role='guest';S.reqSent=false;go('');}
 if(a==='save'){S.saved.add(v);render();}
 if(a==='rq'){S.reqs.splice(+v,1);render();}
 if(a==='vis'){const k=book(v);k.status=k.status==='pub'?'hid':'pub';render();}
 if(a==='chdel'){S.chs.splice(+v,1);S.d.chok=false;chRedraw();}
 if(a==='chadd'){S.chs.push(['','']);S.d.chok=false;chRedraw(true);}
 if(a==='todraft')go('owner');
 if(a==='publish'){const ok=check(need(['title','author','year','eage','ecat','elang',...(val('ecat')==='lit'?[]:['egrade','esubj'])]));
  const dup=BOOKS.some(x=>x.id!==v&&norm(x.title)===norm(val('title'))&&x.year===+val('year')&&x.lang===val('elang')&&(x.grade||'')==val('egrade'));
  const miss=[!S.file&&t('s_file'),!ok&&t('s_data'),(!S.d.chok||S.chs.some(c=>!c[0]||!+c[1]))&&t('chok'),!S.d.perm&&t('perm')].filter(Boolean);
  const n=document.getElementById('need');if(dup)n.innerHTML=`<p>${t('dup')}</p>`;else if(miss.length)n.innerHTML=`<p>${t('need')}:</p><ul>${miss.map(m=>`<li>${m}</li>`).join('')}</ul>`;else{const k=book(v);if(k){k.status='pub';k.title=val('title');k.ch=S.chs.map(c=>[c[0],+c[1]]);}go('owner');}}});
function chRedraw(last){const keep=['title','author','year','eage','ecat','elang','egrade','esubj'].map(i=>[i,val(i)]);const y=scrollY;render();keep.forEach(([i,v])=>{const e=document.getElementById(i);if(e)e.value=v;});scrollTo(0,y);if(last)[...document.querySelectorAll('.chs input[data-k="0"]')].pop()?.focus();}
document.addEventListener('input',e=>{const x=e.target;if(x.id==='q'){S.q=x.value;part();}if(x.dataset.c)S.chs[x.dataset.c][x.dataset.k]=x.value;if(x.dataset.ck)S.d[x.dataset.ck]=x.checked;});
document.addEventListener('change',e=>{const x=e.target;if(x.dataset.f==='l'){S.l=x.value;render(true);}else if(x.dataset.f){S[x.dataset.f]=x.value;part();}
 if(x.id==='pdf'&&x.files[0]){if(!/\.pdf$/i.test(x.files[0].name)){err('pdf','notpdf');return;}S.file=x.files[0].name;if(!S.chs.length)S.chs=[['','']];S.d.chok=false;chRedraw();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(S.sheet){S.sheet=false;render();root.querySelector('[data-a=sheet]')?.focus();}else if(S.menu){S.menu=false;render();root.querySelector('[data-a=menu]')?.focus();}}
 if(e.key==='Tab'&&S.sheet){const f=[...root.querySelectorAll('.sheet button')];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}});
addEventListener('hashchange',()=>{S.menu=S.sheet=false;if(!location.hash.includes('recover'))S.code=false;render();(document.querySelector('.scr')||window).scrollTo(0,0);focusH();});
addEventListener('message',e=>{if(e.data?.role){S.role=e.data.role;S.note='';S.reqSent=false;go(e.data.to||'');}});
const noteBar = () => S.note?`<div class="note" role="status"><p>${t('minor')}</p><button class="btn sm" data-a="note">${t('ok')}</button></div>`:'';
