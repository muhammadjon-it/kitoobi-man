import json,re
new=dict(l.split() for l in open('ids.txt') if l.strip())
old=dict(l.split()[:2] for l in open('assets.old.txt') if l.strip())
old.update({k:'/_blob/'+v for k,v in new.items()})
print('бе расми нав:',[k for k in old if k not in new])
open('assets.txt','w').write(''.join(f'{k} {v}\n' for k,v in old.items()))
prev=json.load(open(r'C:/Users/admin/AppData/Local/Temp/claude/s/342007032872/scratchpad/claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/c583c3ab-5e6b-4234-bf0f-c5fe07195570/project/canvas.json',encoding='utf8'))
def size(n):
    t,w,h=re.match(r'<!--(.*?)\|(\d+)\|(\d+)-->',open(f'src/{n}.htm',encoding='utf8').readline()).groups(); return int(w),int(h)
P=[('web','Веб дар компютер',['Main','Catalog','Book','Login','Register','Profile','Owner']),
('phone','Веб дар телефон',['PhoneHome','PhoneCatalog','PhoneBook','PhoneLogin','Recover']),
('app','Барномаи мобилӣ',['AppStart','AppHome','AppSearch','AppBook','AppLocked','AppSaved','AppProfile']),
('all','Ҳама якҷоя',['All'])]
B={};O=[];N={}
for pid,name,bs in P:
    x=0
    for b in bs:
        w,h=size(b); f=b+'.dc.html'; t=prev['boards'].get(f,{}).get('title','Ҳама якҷоя')
        B[f]=dict(x=x,y=0,w=w,h=h,title=t.split(': ',1)[-1].capitalize() if t.startswith(('Телефон','Барнома')) else t,page=pid,is_interactive=True); O.append(f); x+=w+80
    if pid!='all': N['n-'+pid]=dict(x=0,y=-320,text=name,kind='title1',maxW=max(x-80,1400),page=pid)
prev.update(pages=[dict(id=p,name=n) for p,n,_ in P],boards=B,order=O,notes=N)
json.dump(prev,open('project/canvas.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
