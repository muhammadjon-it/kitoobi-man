s=open('scene.js',encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]; s=s.replace(a,b)
# кӯҳҳо
i=s.index("function mountains("); j=s.index("export async function build(")
s=s[:i]+'''function mountains(col,snow,z,w,h,n,sd){seed=sd;const g=new T.Group();const A=new T.Color(col),S=new T.Color(snow);for(let i=0;i<n;i++){const H=h*rr(.62,1.12),R=H*rr(.8,1.02),sg=8,off=rnd()*6;const pt=(ring,k)=>{const f=[0,.3,.62,1][ring];const a=off+(k%sg)/sg*6.2832+(ring%2)*.39;const hs=Math.sin((k%sg)*12.98+ring*78.2+i*3.1)*43758.5;const q=(hs-Math.floor(hs))-.5;const rad=R*f*(1+q*.24);return new T.Vector3(Math.cos(a)*rad,H*(1-f)*(1+(ring?q*.12:0)),Math.sin(a)*rad);};const v=[],c=[];const tri=(a,b,d,sn)=>{v.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z);const cc=sn?S:A;for(let e=0;e<3;e++)c.push(cc.r,cc.g,cc.b);};const top=pt(0,0);for(let k=0;k<sg;k++){tri(top,pt(1,k+1),pt(1,k),true);for(const ring of [1,2]){const a=pt(ring,k),b=pt(ring,k+1),d=pt(ring+1,k),e=pt(ring+1,k+1);const sn=ring===1&&(k+i)%3===0;tri(a,b,d,sn);tri(b,e,d,false);}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();const m=new T.Mesh(q,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide}));m.position.set((i/(n-1)-.5)*w+rr(-1,1),-.1,z+rr(-1.5,1.5));m.castShadow=m.receiveShadow=true;g.add(m);}return g;}
'''+s[j:]
# танаи борикшаванда
r("const m=new T.Mesh(new T.TubeGeometry(c,8,r,9),bark);const pa=m.geometry.attributes.position;","const m=new T.Mesh(new T.TubeGeometry(c,8,r,10),bark);const pa=m.geometry.attributes.position;for(let i=0;i<pa.count;i++){const u=Math.floor(i/11)/8;const ce=c.getPointAt(u);const fl=n===4?1+.9*Math.pow(1-u,5):1;const k=(1-.36*u)*fl;pa.setXYZ(i,ce.x+(pa.getX(i)-ce.x)*k,ce.y+(pa.getY(i)-ce.y),ce.z+(pa.getZ(i)-ce.z)*k);}m.geometry.computeVertexNormals();const kn=new T.Mesh(new T.SphereGeometry(r*.66,12,10),bark);kn.position.copy(e);kn.castShadow=true;g.add(kn);")
r("new T.Vector3(.05,1,0).normalize(),1.05,.13,4)","new T.Vector3(.05,1,0).normalize(),.95,.17,4)")
r("Math.cbrt(rnd())*.42","Math.cbrt(rnd())*.52"); r("rr(.13,.24);M.compose","rr(.15,.27);M.compose")
r("if(q)q.rotation","if(q)q.rotation") if "if(q)q.rotation" in s else None
r("add(tree(1.35,3000),X(10)-.1,tops[10],-.55,.4)","add(tree(1.6,3800),X(10)-.05,tops[10],-.6,.4)")
i=s.index("  for(const [k,x,z,r,h] of [['alifbo'"); j=s.index("  const p2=add(pencil(1.9")
s=s[:i]+"  for(const [k,x,z,r,h] of [['music',9.75,.7,-.35,2.3],['alifbo',10.9,2.1,-.55,1.9]])if(kind==='hero')add(await standBook(k,h),x,0,z,r,0,-.07);\n"+s[j:]
r("cam.position.set(-1.2,5.6,25.5);cam.lookAt(-.1,3.75,0);","cam.position.set(-1.6,5.4,26.5);cam.lookAt(.35,4.25,0);")
r("{cam=new T.PerspectiveCamera(30,9/12,.1,200);cam.position.set(-13.5,6.6,16);cam.lookAt(.9,3.6,0);}","{cam=new T.PerspectiveCamera(q0.fov||31,9/12,.1,200);cam.position.set(...(q0.p||[-19,8.2,15.5]));cam.lookAt(...(q0.l||[1.1,4.1,0]));}")
r("export async function build(kind){","export async function build(kind,q0={}){"); r("await build(kind);cam.aspect","await build(kind.replace(/-(tall|wide)$/,''),window.q0);cam.aspect")
r("if(kind==='book'){s.background=new T.Color('#ffc04a');floor('#ffbe45');s.fog=new T.Fog('#ffc04a',18,40);","if(kind==='book'||kind==='night'){const nt=kind==='night';const bg=nt?'#1b2f6b':'#ffbf47';s.background=new T.Color(bg);floor(nt?'#1a2d68':'#ffc14d');s.fog=new T.Fog(bg,17,38);")
r("cam=new T.PerspectiveCamera(27,4/5,.1,200);cam.position.set(-1.2,5.4,15.6);cam.lookAt(0,2.7,0);","cam=new T.PerspectiveCamera(27,4/5,.1,200);cam.position.set(...(q0.p||[-1.4,6.2,18.5]));cam.lookAt(...(q0.l||[0,2.75,0]));")
r("add(await standBook('astro',1.9),-4.4,0,-1.2,.5,0,-.05);add(await standBook('zabon',1.7),4.5,0,-.9,-.5,0,-.05);const pp=add(plane(),2.9,4.7","const pp=add(plane(),2.5,5.6")
r(".72+rr(-.6,.1)*(i%2),rr(.6,2.8)",".7,rr(1.9,3.4)*(i%2?1:1)"); r("l.position.y=Math.abs(l.position.x)<2.8&&l.position.z<1.8?.72:.03;","l.position.y=.03;l.position.z=2.9+(i%5)*.35;")
r("add(await standBook(k,2.4,.3),0,0,0,.52);","sun=[5,5,9];add(await standBook(k,2.4,.3),0,0,0,.5);")
r("S.intensity=2.7","S.intensity=clear?2.5:2.9"); r("K.intensity=1.75","K.intensity=clear?2.5:1.9"); r("x=f(x*.92)","x=f(x*(${clear?'1.0':'.98'}))")
r("const px=[];if(kind==='hero')for(let i=0;i<11;i++){}return true;","cam.clearViewOffset();window.px=s.userData.d?.map(p=>{const v=p.clone().project(cam);return [+((v.x+1)*50).toFixed(2),+((1-v.y)*50).toFixed(2)];});return true;")
r("const {X,tops}=stairs();","const {X,tops}=stairs();s.userData.d=tops.map((y,i)=>new T.Vector3(X(i),y+.45,.75));")
open('scene.js','w',encoding='utf8').write(s)
