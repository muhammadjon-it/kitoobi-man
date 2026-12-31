import json
from gen import T
S=json.load(open('sizes.json'))
c=json.load(open(r'C:/Users/admin/AppData/Local/Temp/claude/s/342007032872/scratchpad/claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/c583c3ab-5e6b-4234-bf0f-c5fe07195570/project/canvas.json',encoding='utf8'))
pg=dict(web=['Main','Catalog','Book','Login','Register','Profile','Owner'],phone=['PhoneHome','PhoneCatalog','PhoneBook','PhoneLogin','PhoneRegister','Recover','PhoneProfile'],app=['AppStart','AppHome','AppSearch','AppBook','AppLocked','AppSaved','AppProfile'],all=['All'])
B={};O=[]
for p,bs in pg.items():
    x=0
    for b in bs:
        t,w=T[b]; t=t.split(': ',1)[1] if t.startswith(('Телефон','Барнома')) else t; t=t[0].upper()+t[1:]
        f=b+'.dc.html'; B[f]=dict(x=x,y=0,w=w,h=S[b],title=t,page=p,is_interactive=True)
        if p=='app': B[f]['radius']=40
        O.append(f); x+=w+80
    if p!='all': c['notes']['n-'+p]['maxW']=x-80
c.update(boards=B,order=O); json.dump(c,open('project/canvas.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
