s=open('scene2.js',encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b)
r("add(boy,11.05,.12","add(boy,11.05,.27"); r("[0,-.1,.308],[-.15,0","[0,-.1,.288],[-.15,0")
r("add(cloud(.55),13,3.6,-4);","add(cloud(.6),14.6,6.4,-6);")
r("l:[1.2,6.4,0],f:47}","l:[1.6,5.3,0],f:37}")
# одамон дар саҳнаи китоби кушода
r("const pp=add(plane(),2.5,5.6","{const b=person({girl:false});add(b,-1.75,.3,.75,.5);b.scale.setScalar(1.25);const {legs,arms,H}=b.userData;legs.forEach((l,k)=>{l.rotation.set(-1.5,0,(k?1:-1)*.2);l.userData.k.rotation.x=.25;});b.position.y=.02;arms.forEach((a,k)=>{a.rotation.set(-.75,0,(k?1:-1)*.12);a.userData.e.rotation.set(-.85,0,(k?1:-1)*-.35);});H.rotation.x=.3;const o=openBook('#0f9ea6');o.position.set(0,.98,.5);o.rotation.set(.75,0,0);b.add(o);const g2=person({girl:true});add(g2,1.75,.62,.75,-.35);g2.scale.setScalar(1.25);const u=g2.userData;u.arms[0].rotation.set(-.3,0,-2.5);u.arms[1].rotation.set(-.2,0,.35);u.H.rotation.set(-.2,.2,.05);u.legs[0].rotation.x=.12;}const pp=add(plane(),2.9,5.9")
r("if(kind.startsWith('one-'))","if(kind==='girl'||kind==='boy'){sun=[-4,6,8];const g=person({girl:kind==='girl'});s.add(g);g.rotation.y=.18;const u=g.userData;u.arms[0].rotation.set(-1.05,0,.32);u.arms[0].userData.e.rotation.set(-.9,0,.5);u.arms[1].rotation.set(-.35,0,2.5);u.arms[1].userData.e.rotation.set(-.3,0,.3);const b=openBook(kind==='girl'?'#0f9ea6':'#d62a4c');b.position.set(-.1,1,.36);b.rotation.x=1.25;b.scale.setScalar(.78);g.add(b);cam=new T.PerspectiveCamera(20,.75,.1,60);cam.position.set(0,1.25,6.9);cam.lookAt(.03,1.0,0);s.userData.clear=true;}\n if(kind.startsWith('one-'))")
open('scene2.js','w',encoding='utf8').write(s)
h=open('render2.html',encoding='utf8').read().replace("const c={heroP:{fov:27,p:[-19,8.6,15.5],l:[.9,4.7,0]},'heroP-tall':{fov:47,p:[-19,9.4,15.5],l:[1.2,6.4,0]}","const c={heroP:{g:3,fov:19,p:[-13,7.2,20],l:[1.6,5.2,0]},'heroP-tall':{g:4,fov:38,p:[-13,8.6,16],l:[2.6,6.6,0]}")
open('render2.html','w',encoding='utf8').write(h)
