# проверка: каждое MVP-требование ТЗ имеет экран
import re,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
M='''Register:001,002,121 Login:001 Recover:002 Main:130,131 Catalog:003,004,007 Book:006,007,008,042,009 Owner:005,016,007,009,032 Reader:010,012,014,086,113 ReaderNight:011,013,014 Listen:080,081,082,083 Translate:084,085 Notes:015 Home:012 Learn:030,031 AI:020,030,031,041,055 Photo:027 Quiz:022,028 Test:021,029,030,042 Result:021,025,028,029 Exam:070,071 Lang:090,091 Video:072,073 Rating:023,024,025,026 Duel:100 Month:102,115 Clubs:152,153 Tree:101,105,106,117,014 Year:107 Market:061,142,143,141 Ad:062,064,065,140 NewAd:060,063,064,141,143 Travel:066,069 Buy:032,033,035,036,037 Receipts:034,035,036 Link:050,123,124,125,126,127,133 Parent:051,054,056,057,058,059,091 Access:052,053,128,059 ChildChat:055,056,122 Family:150,151 Report:132 Profile:050,120,121 Notices:116,106,054 States:110,111,112,113,031 Media:072,073,074,080,102 Complaints:065,068,115,153 Admins:073,053'''
m={}
for x in M.split():
    b,r=x.split(':')
    assert os.path.exists(f'project/{b}.dc.html'),b
    for i in r.split(','): m.setdefault('R-'+i,[]).append(b)
tz=open('../../../tz/TZ.md',encoding='utf8').read()
rs=re.findall(r'^- (R-\d+) \[(MVP|later)\] — (.*?)(?: \(D:|$)',tz,re.M)
mvp=[(a,c) for a,b,c in rs if b=='MVP']; later=[(a,c) for a,b,c in rs if b!='MVP']
miss=[a for a,_ in mvp if a not in m]; print('MVP',len(mvp),'без экрана:',miss,'лишние:',[k for k in m if k not in dict(mvp)])
o='# Дизайн v5: все функции ТЗ\n\nСтатус: дизайн утверждён пользователем 30.12.2026 («Утверждаю»). Облик прежний, добавлены экраны для всех частей ТЗ: 46 экранов сайта, 47 экранов сайта на телефоне, 34 экрана приложения.\n\n- Холст: https://claude.ai/artifact/RPcpSMY8mBjfSC8khHVCFR\n- Живая страница: https://claude.ai/artifact/8NMnV6zRiRT8HckQJXthtf\n- Сборка: `python gen.py` → `node shots.mjs …` → `python final.py` → `node norm.mjs` → `python canvas.py`; живая страница: `python live.py`, проверка `node lt.mjs 390 844 5743`.\n- Имена, числа, цены и тексты на экранах вымышлены для примера. Номер карты владельца не указан: его даст владелец.\n\n## Требования MVP и экраны\n\n| Требование | Экран | Суть |\n|---|---|---|\n'
o+=''.join(f'| {a} | {", ".join(m.get(a,["НЕТ"]))} | {c[:110]}{"…" if len(c)>110 else ""} |\n' for a,c in mvp)
o+='\n## Отложено в ТЗ (later), экранов пока нет, кроме R-160 (AppSaved)\n\n'+''.join(f'- {a}: {c}\n' for a,c in later)
open('README.md','w',encoding='utf8').write(o); sys.exit(bool(miss))
