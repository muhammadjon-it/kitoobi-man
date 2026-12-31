s=open('scene2.js',encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b)
r("add(globe(),-9.6,0,.4,-.4).scale.setScalar(1.5);","")
r("girl.scale.setScalar(1.12)","girl.scale.setScalar(1.5)"); r("boy.scale.setScalar(1.12)","boy.scale.setScalar(1.55)")
r("(u<=0?.35:.95)-end*1.1","(u<=0?.35:mv?1.0:.62)-end*.75")
r("add(boy,9.75,.36,1.0,-.45)","add(boy,9.75,.12,.95,-.42)")
r("for(const [k,x,z,r,h] of [['music',11.4,-.4,-.3,2.3]])","for(const [k,x,z,r,h] of [['music',12.6,-.9,-.3,2.6],['zabon',-10.6,1.2,.4,2.2]])")
s+='''
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
export async function seq(W,H,N,phone){const q=await setup('hero',W,H,N);const {s,cam}=q;cam.aspect=W/H;const wide=phone?{p:[-19,9.4,15.5],l:[1.2,6.4,0],f:47}:{p:[-1.6,5.5,27],l:[.5,4.72,0],f:24};
 window.frame=async(t)=>{const g=t*11;const gq=Math.max(0,g-.0);s.userData.girl(gq);
  const u=Math.max(0,Math.min(10,gq));const X=-7.6+u*1.5,Y=.44+u*.4;const a=ss(0,.13,t),z=ss(.84,1,t);
  const c=phone?{p:[X-2.6,Y+2.6,12],l:[X+.35,Y+1.75,0],f:34}:{p:[X-4.6,Y+2.5,10.6],l:[X+1.5,Y+1.35,0],f:27};
  const e=phone?{p:[3.6,9.6,16.5],l:[7.0,8.6,0],f:36}:{p:[1.5,8.6,17],l:[5.0,7.9,0],f:27};
  const v=k=>[0,1,2].map(i=>mix(mix(wide[k][i],c[k][i],a),e[k][i],z));cam.fov=mix(mix(wide.f,c.f,a),e.f,z);cam.position.set(...v('p'));cam.lookAt(...v('l'));cam.updateProjectionMatrix();await q.go();return await new Promise(k=>q.dom.toBlob(b=>{const R=new FileReader();R.onload=()=>k(R.result.split(',')[1]);R.readAsDataURL(b);},'image/webp',.8));};return true;}
'''
open('scene2.js','w',encoding='utf8').write(s)
