import re,os,json,glob,sys
A=dict(l.split() for l in open('assets.txt'))
inc={os.path.basename(f):open(f,encoding='utf8').read().strip() for f in glob.glob('inc/*')}
os.makedirs('prev',exist_ok=True)
sizes={}
def row(m):
    p=[x.split(';') for x in m[1].split('|')]; col,n,extra=p[0][0],p[0][1],(p[0]+[''])[2]; it=p[1:]
    img=''.join(f'<a href="{e[4] if len(e)>4 else "Book.dc.html"}"><img src="{{b-{e[0]}}}" alt="Муқоваи «{e[1]}»"></a>' for e in it)
    cap=''.join(f'<div><b>{e[1]}</b><span>{e[2]}</span><span class="age{" l" if e[3].endswith("!") else ""}">{inc["lock"] if e[3].endswith("!") else ""}{e[3].strip("!")}</span></div>' for e in it)
    return f'<div class="shelf {extra}" style="grid-template-columns: repeat({n}, minmax(0, 1fr))">{img}</div>\n<div class="plank" style="--p: {col}"></div>\n<div class="cap {extra}" style="grid-template-columns: repeat({n}, minmax(0, 1fr))">{cap}</div>'
SEC={os.path.basename(f):open(f,encoding='utf8').read().strip() for f in glob.glob('sec/*')}
def sh(m):
    o=''
    for e in (x.split(';') for x in m[1].split('|')): o+=f'<a class="cell" href="Book.dc.html"><div class="shelf" style="padding: 0 9%"><img src="{{b-{e[0]}}}" alt="Муқоваи «{e[1]}»"></div><div class="plank" style="border-radius: 0"></div><div class="cap" style="padding: 20px 14px 0 9%"><div style="padding: 0"><b>{e[1]}</b><span>{e[2]}</span><span class="age">{e[3]}</span></div></div></a>'
    return f'<div class="sh">{o}</div>'
def exp(s):
    s=re.sub(r'@@(\w+)@@',lambda m:SEC[m[1]]+chr(10),s); s=re.sub(r'%sh (.*?)%',sh,s)
    for _ in range(3): s=re.sub(r'@(\w+)@',lambda m:inc.get(m[1],m[0]),s)
    return s
for f in sorted(glob.glob('src/*.htm')):
    n=os.path.basename(f)[:-4]; s=open(f,encoding='utf8').read(); t,w,h=re.match(r'<!--(.*?)\|(\d+)\|(\d+)-->',s).groups(); body=exp(re.sub(r'%row (.*?)%',row,s.split('-->',1)[1].strip())); sizes[n]=(t,int(w),int(h))
    d=f'<!doctype html>\n<html lang="tg">\n<head>\n<meta charset="utf-8">\n<title>{t}</title>\n{inc["head"]}\n{body}\n</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{{"$preview":{{"width":{w},"height":{h}}}}}\'>\nclass Component extends DCLogic {{\nrenderVals() {{ return {{}}; }}\n}}\n</script>\n</body>\n</html>\n'
    left=set(re.findall(r'\{(b-\w+|s\w+|o[A-Z]\w+|boy|girl|[\w-]*(?:tall|wide|hero\w*))\}',d))-set(A); assert not left,(n,left)
    fill=lambda m:lambda x:re.sub(r'\{([\w-]+)\}',lambda q:m(q[1]) if q[1] in A else q[0],x)
    open(f'project/{n}.dc.html','w',encoding='utf8').write(fill(lambda k:A[k])(d))
    open(f'prev/{n}.html','w',encoding='utf8').write(fill(lambda k:f'../up/{k}.webp')(d).replace('./support.js','data:,'))
for p in ('project','prev'): open(p+'/kit.css','w',encoding='utf8').write(open('src/kit.css',encoding='utf8').read()+open('src/home.css',encoding='utf8').read())
json.dump(sizes,open('sizes.json','w',encoding='utf8'),ensure_ascii=False)
# саҳифаи зинда
def live():
    A2=lambda x:re.sub(r'\{([\w-]+)\}',lambda q:f'img/{q[1]}.webp' if q[1] in A else q[0],x)
    b=exp('@@shelf@@@@search@@@@fans@@@@inside@@@@ages@@@@next@@@@app@@@@end@@')
    nav=exp('@nav@')
    pin=f'''<div class="climb"><div class="pin"><picture><source media="(max-aspect-ratio: 17/20)" srcset="f/u00.webp"><img src="img/hero0.webp" alt="Зинаи китобҳо аз синфи 1 то 11, дар поёнаш духтарча бо куртаи атлас"></picture><canvas aria-hidden="true"></canvas>{nav}<div class="op"><h1>Аз синфи 1 то 11,<br>зина ба зина</h1><form>{inc["find"]}<input id="q0" aria-label="Ҷустуҷӯи китоб" placeholder="Номи китоб ё муаллиф"><button class="btn" style="padding: 0 20px; box-shadow: none">Ёфтан</button></form></div><div class="now"><b style="font-size: clamp(19px, 2cqw, 28px)">Синфи</b><div class="n">1</div><p></p><a class="btn y" href="#sinfho">Рафи синфи 1</a></div><div class="jump"></div></div></div>'''
    h=A2(pin+b)
    for a,c in (('Catalog.dc.html','#sinfho'),('Book.dc.html','#kitob'),('Main.dc.html#','#'),('Main.dc.html','#')): h=h.replace(a,c)
    h=re.sub(r'href="(Login|Register)\.dc\.html"','href="#hisob" data-demo',h); h=h.replace('<a class="btn n" href="#kitob"','<a class="btn n" href="#kitob" data-demo'); h=h.replace('<button>РУ','<button data-demo>РУ').replace('<button>EN','<button data-demo>EN')
    css=''.join(open(f'src/{c}.css',encoding='utf8').read() for c in ('kit','home','live'))
    open('live/index.html','w',encoding='utf8').write(f'''<title>Китоби ман, саҳифаи зинда</title>
<meta name="claude:search" content="Саҳифаи асосии зиндаи китобхонаи мактабӣ «Китоби ман». Духтарча аз зинаи китобҳо аз синфи 1 то 11 мебарояд. Дар саҳифа интихоби синф, ҷустуҷӯи китоб ва қулфи синну сол кор мекунанд. School textbook library landing page, 3D scroll story, design prototype.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@600;700;800;900&family=Onest:wght@400;500;600;700&display=swap">
<style>{css}</style>
<div class="r h live">{h}</div>
<script>{open('live.js',encoding='utf8').read()}</script>
''')
live()
