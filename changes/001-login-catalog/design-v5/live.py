from gen import *
hd=HD; sub=dict(zabon='Забони тоҷикӣ',alifbo='Забони тоҷикӣ',math='Математика',music='Мусиқӣ')
D={k:dict(t=v[0],a=v[1],y=v[2],c=v[3],g=v[4],h=hd.get(k,'#24337C'),s=sub.get(k,''),l='Англисӣ' if k=='eng' else 'Тоҷикӣ',d=k not in('ghul','yod','rob','shoh')) for k,v in B.items()}
o=''; ids={}
for n in fl(GR):
    s=P[n]
    def uq(m):
        i=m[2]; return f'{m[1]}="{i if ids.setdefault(i,n)==n else i+"-"+n.lower()}"'
    s=re.sub(r'\b(id|for)="([^"]+)"',uq,s)
    s=re.sub(r"name='(\w+)'",lambda m:f"name='{m[1]}-{n.lower()}'",s); s=re.sub(r'type="radio" name="(\w+)"',lambda m:f'type="radio" name="{m[1]}-{n.lower()}"',s)
    o+=f'<div class="v" id="v-{n.lower()}"{"" if n=="Main" else " hidden"}>{s}</div>\n'
low={n:n.lower() for n in T}
o=re.sub(r'(href|action)="(?:Phone)?(\w+)\.dc\.html"',lambda m:f'{m[1]}="#{m[2].lower()}"',o)
used=set(re.findall(r'\{([cs]-\w+)\}',o)); o=fill(o,lambda k:f'img/{k}.webp')
MN=[('main','Асосӣ'),('home','Китобҳои ман'),('catalog','Каталог'),('learn','Омӯзиш'),('ai','Устоди AI'),('rating','Мусобиқа'),('market','Бозори китоб'),('profile','Профили ман'),('parent','Барои волидон'),('owner','Барои соҳиб')]
mm='<nav class="mm" aria-label="Меню" hidden>'+''.join(f'<a href="#{h}">{t}</a>' for h,t in MN)+'</nav>'
demo='<div class="demo"><label for="all">Намуна. Ҳамаи саҳифаҳо:</label><select id="all">'+''.join(f'<optgroup label="{t}">'+''.join(f'<option value="{n.lower()}">{s}</option>' for n,s in q)+'</optgroup>' for t,q in GR)+'</select></div>'
extra='''html{color-scheme:light}body{margin:0;background:#fff}[hidden]{display:none!important}
.demo{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 12px;background:#141B34;color:#D5DCF7;font-size:14px;padding:5px 16px}.demo select{height:44px;max-width:100%;border-radius:11px;border:1px solid #3A4674;background:#1E2645;color:#fff;font:600 15px Inter,Arial,sans-serif;padding:0 10px}
.mm{position:fixed;z-index:9;right:12px;top:calc(110px + env(safe-area-inset-top,0px));background:#fff;color:#141B34;border:1px solid #D3DAEE;border-radius:16px;padding:8px;box-shadow:0 8px 24px rgba(12,16,34,.18);min-width:220px;max-height:75vh;overflow:auto}
.mm a{display:flex;align-items:center;min-height:46px;padding:0 14px;border-radius:11px;font-weight:600}
.toast{position:fixed;z-index:9;left:16px;right:16px;bottom:calc(20px + env(safe-area-inset-bottom,0px));margin:auto;width:fit-content;max-width:calc(100% - 32px);background:#141B34;color:#fff;border-radius:14px;padding:13px 18px;font-weight:500;box-shadow:0 0 0 1px #3A4674}
.pw svg,.r mark,.plst>div,.ages .chip{cursor:pointer}
.leaf{position:absolute;top:0;bottom:0;left:50%;width:50%;transform-origin:0 50%;background:#FBF7EC;border-left:1px solid #E6E0D0;box-shadow:0 0 18px rgba(60,50,30,.22);pointer-events:none}
.leaf.f{animation:tf .5s ease-in forwards}.leaf.b{animation:tf .5s ease-out reverse forwards}.nt0 .leaf{background:#232B50;border-color:#2A3357}.spr{perspective:2200px}
@keyframes tf{from{transform:rotateY(0)}to{transform:rotateY(-178deg)}}
.qa .ok{background:#CDEBD3;border-color:#CDEBD3;color:#14472A}.qa .no{background:#F9D6D1;border-color:#F9D6D1;color:#7D1D16}.rs{font-weight:600;margin:0}
@media(prefers-reduced-motion:reduce){.leaf{display:none}}
@media(min-width:901px){.sd{position:sticky;top:0;height:100vh;min-height:560px}}
@container (max-width:900px){.spr .leaf{left:0;width:100%}.wide{display:none}}
'''
open('live/index.html','w',encoding='utf8').write(f'''<!doctype html>
<html lang="tg"><head><meta charset="utf-8"><title>Китоби ман, саҳифаи зинда</title>
<meta name="claude:search" content="Намунаи зиндаи сайти «Китоби ман»: хондани китоб бо варақзанӣ, гӯш кардан, тарҷума, устоди AI, тест ва викторина, рейтинг, дуэл, клубҳо, бозори китоб ва назорати волидон. Намуди содда, сафед ва кабуд, бо муқоваҳои китоб. Digital library, e-book reader and learning website prototype.">
<meta name="viewport" content="width=device-width,initial-scale=1">
{FONT}
<style>{CSSALL}{extra}</style></head><body>
<div class="r">
{demo}{o}{mm}<div class="toast" role="status" hidden></div>
</div>
<template id="lk">{ic("lock")}</template><template id="t-play">{ic("play",28)}</template><template id="t-pause">{ic("pause",28)}</template><template id="t-water">{WATER}</template>
<script type="application/json" id="data">{json.dumps(D,ensure_ascii=False)}</script>
<script src="app.js"></script></body></html>
''')
import shutil
for k in used: shutil.copy(f'img/{k}.webp',f'live/img/{k}.webp')
shutil.copy('live.js','live/app.js'); print(len(o),sorted(k for k in used if k[0]=='s'))
