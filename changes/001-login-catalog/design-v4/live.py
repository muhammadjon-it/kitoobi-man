from gen import *
sub=dict(zabon='Забони тоҷикӣ',alifbo='Забони тоҷикӣ',math='Математика',music='Мусиқӣ')
hd=dict(alifbo='#7A5208',eng='#1F4E8C',inf='#22343C',ghul='#2A1620',yod='#5A1C1F',zabon='#0F4F3B',road='#1E4E73',math='#5B2352',rob='#7A3E0C',music='#0B4552',tab='#2C5F1F',shoh='#2B2A6B')
pg=dict(zabon=192,road=64)
D={k:dict(t=v[0],a=v[1],y=v[2],c=v[3],g=v[4],h=hd[k],p=pg.get(k,0),s=sub.get(k,''),l='Англисӣ' if k=='eng' else 'Тоҷикӣ',d=k not in('ghul','yod','rob','shoh')) for k,v in B.items()}
o=''
for n in ('Main','Catalog','Book','Login','Register','Profile','Recover'):
    s=P[n]
    if n=='Book': s=s.replace('</ol></section>','</ol><p class="mu nc" hidden>Рӯйхати бобҳои ин китоб дар намуна нест.</p></section>',1)
    o+=f'<div id="v-{n.lower()}"{"" if n=="Main" else " hidden"}>{s}</div>\n'
o=re.sub(r'(href|action)="(?:Phone)?(\w+)\.dc\.html"',lambda m:f'{m[1]}="#{m[2].lower()}"',o)
o=fill(o,lambda k:f'img/{k}.webp')
mm='<nav class="mm" aria-label="Меню" hidden>'+''.join(f'<a href="#{h}">{t}</a>' for h,t in (('main','Асосӣ'),('catalog','Каталог'),('profile','Профили ман'),('login','Даромадан'),('register','Сабти ном')))+'</nav>'
css=open('src/kit.css',encoding='utf8').read()
extra='''html{color-scheme:light}body{margin:0;background:#fff}
.r{min-height:100vh}
.mm{position:fixed;z-index:9;right:12px;top:calc(60px + env(safe-area-inset-top,0px));background:#fff;color:#141B34;border:1px solid #D3DAEE;border-radius:16px;padding:8px;box-shadow:0 8px 24px rgba(12,16,34,.18);min-width:220px}
.mm a{display:flex;align-items:center;min-height:48px;padding:0 14px;border-radius:11px;font-weight:600}
.toast{position:fixed;z-index:9;left:16px;right:16px;bottom:calc(20px + env(safe-area-inset-bottom,0px));margin:auto;width:fit-content;max-width:calc(100% - 32px);background:#141B34;color:#fff;border-radius:14px;padding:13px 18px;font-weight:500}
.f .pw svg{cursor:pointer}
@media(min-width:901px){.sd{position:sticky;top:0;height:100vh;min-height:560px}#v-recover .mn{max-width:460px;margin:0 auto}}
'''
open('live/index.html','w',encoding='utf8').write(f'''<title>Китоби ман, саҳифаи зинда</title>
<meta name="claude:search" content="Намунаи зиндаи сайти «Китоби ман»: саҳифаи асосӣ, каталог бо ҷустуҷӯ ва филтр, саҳифаи китоб бо бобҳо, даромадан, сабти ном ва профил. Намуди содда, сафед ва кабуд, бо муқоваҳои китоб. Digital library website prototype, book catalog, clean minimal design.">
<meta name="claude:viewport-fit-sides" content="cover">
{FONT}
<style>{css}{extra}</style>
<div class="r">
{o}{mm}<div class="toast" role="status" hidden></div>
</div>
<template id="lk">{ic("lock")}</template>
<script type="application/json" id="data">{json.dumps(D,ensure_ascii=False)}</script>
<script>{open('live.js',encoding='utf8').read()}</script>
''')
