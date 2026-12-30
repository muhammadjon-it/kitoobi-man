# тартиби экранҳо дар канвас: саҳифаи дароз дар чап, ҳар қисм як қатор бо сарлавҳа
import json,runpy,os,shutil
keep={f:open('project/'+f,encoding='utf8').read() for f in os.listdir('project')}
g=runpy.run_path('gen.py',run_name='x'); T,GR,FG,AG=(g[k] for k in('T','GR','FG','AG')); S=json.load(open('sizes.json'))
for f,s in keep.items(): open('project/'+f,'w',encoding='utf8').write(s)
c=json.load(open('base-canvas.json',encoding='utf8')); B={}; O=[]; N={}
def put(p,b,x,y):
    tt,w=T[b]; f=b+'.dc.html'; assert S[b]<=8000,(b,S[b])
    B[f]=dict(x=x,y=y,w=w,h=S[b],title=tt,page=p,is_interactive=True); O.append(f)
    if p=='app': B[f]['radius']=40
    return w
for p,G in (('web',GR),('phone',FG),('app',AG)):
    y=x0=0
    tall=max((b for _,q in G for b,_ in q),key=S.get)
    if S[tall]>4000: x0=put(p,tall,0,0)+200
    else: tall=None
    for i,(t,q) in enumerate(G):
        r=[b for b,_ in q if b!=tall]; x=x0
        if not r: continue
        for b in r: x+=put(p,b,x,y)+80
        N[f'n-{p}-{i}']=dict(x=x0,y=y-240,text=t,kind='title1',maxW=max(x-x0-80,1000),page=p)
        y+=max(S[b] for b in r)+440
    print(p,'tall',tall,'rows height',y)
y=0
for b in ('All','AllPhone','AllApp'):
    f=b+'.dc.html'; assert S[b]<=8000,(b,S[b]); B[f]=dict(x=0,y=y,w=2560,h=S[b],title=T[b][0],page='all',is_interactive=True); O.append(f); y+=S[b]+160
c.update(boards=B,order=O,notes=N); json.dump(c,open('project/canvas.json','w',encoding='utf8'),ensure_ascii=False,indent=1); print(len(B),'boards',len(N),'notes')
