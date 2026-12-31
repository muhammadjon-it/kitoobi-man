s=open('scene2.js',encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b)
r("for(let i=0;i<11;i++){let y=0;const n=i+1;","for(let i=0;i<12;i++){let y=0;const n=i+1;")
r("'#2453dc','#ff7650'];const dg","'#2453dc','#ff7650','#d62a4c'];const dg")
r("tops.push(y);const q=digit","tops.push(y);if(i>10)continue;const q=digit")
r("X(10)-.1,tops[10],-.55,.4)","X(11),tops[11],-.3,.4)") if "X(10)-.1,tops[10],-.55,.4)" in s else r("X(10)-.05,tops[10],-.6,.4)","X(11)+.05,tops[11],-.3,.4)")
r("s.userData.d=tops.map(","s.userData.d=tops.slice(0,11).map(")
r("add(pile,9.75","add(pile,11.05"); r("'#ffb520',null),9.75","'#ffb520',null),11.05"); r("add(boy,9.75","add(boy,11.05"); r("['music',12.6,-.9","['music',13.4,-1.2")
r("cam.position.set(-1.6,5.5,27);cam.lookAt(.5,4.72,0);","cam.position.set(-.8,5.7,28.6);cam.lookAt(1.35,5.0,0);")
r("{p:[-1.6,5.5,27],l:[.5,4.72,0],f:24}","{p:[-.8,5.7,28.6],l:[1.35,5.0,0],f:24}")
r("{p:[3.6,9.6,16.5],l:[7.0,8.6,0],f:36}:{p:[1.5,8.6,17],l:[5.0,7.9,0],f:27}","{p:[4.6,8.4,15.5],l:[8.1,7.9,0],f:36}:{p:[2.2,7.9,16],l:[5.6,7.4,0],f:27}")
open('scene2.js','w',encoding='utf8').write(s)
