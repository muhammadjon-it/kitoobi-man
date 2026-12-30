GR=[('Меҳмон',[('Main','Саҳифаи асосӣ'),('Login','Вуруд'),('Register','Сабти ном'),('Recover','Пароли нав')]),
('Хондан',[('Home','Китобҳои ман'),('Catalog','Каталог'),('Book','Саҳифаи китоб'),('Reader','Хондан: варақзанӣ'),('ReaderNight','Хондан: худгард ва шабона'),('Listen','Гӯш кардан'),('Translate','Тарҷума'),('Notes','Дафтари иқтибос')]),
('Омӯзиш',[('Learn','Омӯзиш'),('AI','Устоди AI'),('Photo','Акси масъала'),('Quiz','Викторина ва интихоби тест'),('Test','Тест'),('Result','Натиҷаи тест'),('Exam','Омодагӣ ба имтиҳон'),('Lang','Омӯзиши забон'),('Video','Видеодарсҳо')]),
('Мусобиқа ва одат',[('Rating','Рейтинг'),('Duel','Дуэл'),('Month','Китоби моҳ'),('Clubs','Клубҳо'),('Tree','Дарахти дониш'),('Year','Натиҷаи сол')]),
('Бозор ва харид',[('Market','Бозори китоб'),('Ad','Эълон'),('NewAd','Эълони нав'),('Travel','Китоби мусофир'),('Buy','Харид бо чек')]),
('Волидон',[('Link','Пайваст бо рамз'),('Parent','Фарзандон'),('Access','Иҷозати китобҳо'),('ChildChat','Гуфтугӯ бо AI'),('Family','Оила мехонад'),('Report','Ҳисобот бо линк')]),
('Профил',[('Profile','Профили ман'),('Notices','Огоҳиҳо'),('States','Ҳолатҳои махсус')]),
('Соҳиб ва админ',[('Owner','Китоби нав'),('Receipts','Чекҳо'),('Media','Аудио ва видео'),('Complaints','Шикоятҳо'),('Admins','Админҳо')])]
PM=dict(Main='PhoneHome',Home='PhoneMy'); PM.update({n:'Phone'+n for _,g in GR for n,_ in g if n not in PM})
# ===== барнома: ҳамон қисмҳо дар экрани хурд
inner=lambda n: _r.search(r'<main class="mn">(.*)</main>',P[n],_r.S)[1]
def fr2(n,on,hb='',back=''):
    b=inner(n)
    h=f'<div class="sb0" style="background: {hb or "#fff"}"></div>'
    return f'<div class="ap fr">{h}<div class="mn">{b}</div>{tab(on)}</div>'
AF=dict(Listen=('Китобҳо',HD['tab']),Notes=('Китобҳо',''),Learn=('Омӯзиш','#24337C'),Photo=('Омӯзиш',''),Quiz=('Омӯзиш',''),Result=('Омӯзиш',HD['tab']),Exam=('Омӯзиш','#24337C'),Lang=('Омӯзиш',''),Video=('Омӯзиш',''),Rating=('Мусобиқа','#24337C'),Duel=('Мусобиқа','#5A1C1F'),Month=('Мусобиқа',HD['shoh']),Tree=('Мусобиқа',''),Year=('Мусобиқа','#24337C'),Market=('Ман',''),Ad=('Ман',''),Travel=('Ман',HD['rob']),Buy=('Каталог',HD['eng']),Family=('Ман',''),Access=('Ман',''))
def tab(on): return '<nav class="tb" aria-label="Қисмҳо">'+''.join(f'<a href="{h}.dc.html"{" class=\"on\" aria-current=\"page\"" if t==on else ""}>{ic(i,24)}{t}</a>' for i,t,h in (('mark','Китобҳо','AppHome'),('cat','Каталог','AppSearch'),('cap','Омӯзиш','AppLearn'),('cup','Мусобиқа','AppRating'),('user','Ман','AppProfile')))+'</nav>'
for n in ('AppHome','AppSearch','AppAI','AppClubs','AppProfile'):
    on=dict(AppHome='Китобҳо',AppSearch='Каталог',AppAI='Омӯзиш',AppClubs='Мусобиқа',AppProfile='Ман')[n]
    P[n]=_r.sub(r'<nav class="tb".*?</nav>',lambda m:tab(on),P[n],flags=_r.S).replace('Ёрдамчии AI','Устоди AI')
for n,(on,hb) in AF.items(): P['App'+n]=fr2(n,on,hb)
P['AppNight']=ap(f'<div class="nt0 anx">{bck("Гардиши об","AppReader",f"""<span class="tmr">{ic("clock",18)}<b>12:40</b></span>""")}<div class="bd rdx" style="font-size: 21px"><p>{TX[0]}</p><p>{TX[1]}</p><p class="dim">{TX[2]}</p></div><div class="ft2 f4" style="border-color: #2A3357"><button type="button" class="btn a" aria-label="Истодан">{ic("pause")}</button><div class="sp"><span>Суръат</span><b> 120 калима</b><div class="bar"><i style="width: 27%"></i></div></div></div></div>')
AG=[('Хондан',[('AppStart','Вуруд'),('AppHome','Китобҳои ман'),('AppSearch','Каталог'),('AppBook','Саҳифаи китоб'),('AppLocked','Китоби қулф'),('AppReader','Хондан'),('AppNight','Шабона ва худгард'),('AppListen','Гӯш кардан'),('AppNotes','Дафтари иқтибос'),('AppSaved','Захира, бе интернет')]),
('Омӯзиш',[('AppLearn','Омӯзиш'),('AppAI','Устоди AI'),('AppPhoto','Акси масъала'),('AppQuiz','Викторина'),('AppTest','Тест'),('AppResult','Натиҷа'),('AppExam','Омодагӣ ба имтиҳон'),('AppLang','Омӯзиши забон'),('AppVideo','Видеодарсҳо')]),
('Мусобиқа ва одат',[('AppRating','Рейтинг'),('AppDuel','Дуэл'),('AppMonth','Китоби моҳ'),('AppClubs','Клубҳо'),('AppTree','Дарахти дониш'),('AppYear','Натиҷаи сол')]),
('Бозор, волидон, профил',[('AppMarket','Бозори китоб'),('AppAd','Эълон'),('AppTravel','Китоби мусофир'),('AppBuy','Харид бо чек'),('AppParent','Волидон'),('AppAccess','Иҷозати китобҳо'),('AppFamily','Оила мехонад'),('AppNotices','Огоҳиҳо'),('AppProfile','Профили ман')])]
P['AppClubs']=P['AppClubs'].replace('class="ap"','class="ap fr"',1)
P['AppParent']=P['AppParent'].replace('class="ap"','class="ap fr"',1)
FG=[(t,[(PM[n],s) for n,s in g]+([('PhoneMenu','Меню')] if i==0 else [])) for i,(t,g) in enumerate(GR)]
T={}
for g,w in ((GR,1440),(FG,390),(AG,390)):
    for _,q in g:
        for n,t in q: T[n]=(t,w)
T['All']=('Ҳама якҷоя',2560)
def phone(n,s):
    if n.startswith('Phone'): s=_r.sub(r'(href|action)="(\w+)\.dc\.html"',lambda m:f'{m[1]}="{PM.get(m[2],m[2])}.dc.html"',s)
    if n.startswith('App'):
        def f(m):
            x=m[2]; m2=dict(Home='AppHome',Catalog='AppSearch',Reader='AppReader',ReaderNight='AppNight',Login='AppStart').get(x,'App'+x)
            return f'{m[1]}="{x if x in T and x.startswith("App") else m2 if m2 in T else "AppHome"}.dc.html"'
        s=_r.sub(r'(href|action)="(\w+)\.dc\.html"',f,s)
    return s
def im(n,w): return f'<figure style="margin: 0; width: {w}px"><img src="{{s-{n}}}" alt="{T[n][0]}" style="width: {w}px; height: auto; border: 1px solid #D3DAEE; border-radius: {12 if w>400 else 22}px"><figcaption style="font-size: 17px; font-weight: 600; padding-top: 10px">{T[n][0]}</figcaption></figure>'
def mason(ns,k,w,g):
    H=[0]*k; C=[[] for _ in range(k)]
    for n in ns:
        i=H.index(min(H)); C[i].append(n); H[i]+=min(CAP.get(n,9e9),S.get(n,900)/T[n][1]*w)+g+40
    return f'<div style="display: flex; gap: {g}px; align-items: flex-start">'+''.join(f'<div style="display: grid; gap: {g}px">{"".join(im(n,w) for n in c)}</div>' for c in C)+'</div>'
S=json.load(open('sizes.json')) if os.path.exists('sizes.json') else {}
fl=lambda G:[n for _,q in G for n,_ in q]
CAP={'Main':1500,'PhoneHome':1500}
def im(n,w):
    h=S.get(n,900)/T[n][1]*w; c=CAP.get(n); st=f'height: {c}px; object-fit: cover; object-position: top' if c and c<h else 'height: auto'
    return f'<figure style="margin: 0; width: {w}px"><img src="{{s-{n}}}" alt="{T[n][0]}" style="width: {w}px; {st}; border: 1px solid #D3DAEE; border-radius: {12 if w>400 else 22}px"><figcaption style="font-size: 17px; font-weight: 600; padding-top: 10px">{T[n][0]}</figcaption></figure>'
def sheet(t,s,G,k,w,g):
    ns=fl(G); return f'<div style="background: #F3F5FC; padding: 90px; display: grid; gap: 56px">{h2(t,f"{s}, {len(ns)} экран")}{mason(ns,k,w,g)}</div>'
P['All']=sheet('Веб дар компютер','Сайт дар экрани калон',GR,5,448,35)
P['AllPhone']=sheet('Веб дар телефон','Ҳамон сайт дар телефон',FG,9,236,32)
P['AllApp']=sheet('Барномаи мобилӣ','Барои Android ва iPhone',AG,9,236,32)
T['All']=('Веб дар компютер',2560); T['AllPhone']=('Веб дар телефон',2560); T['AllApp']=('Барномаи мобилӣ',2560)
