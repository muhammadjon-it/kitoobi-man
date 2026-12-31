import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {WebGLPathTracer} from 'three-gpu-pathtracer';
let S=7;export const R=()=>(S=(S*16807)%2147483647)/2147483647;const rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
// ранг аз рӯйи ҷой: анор → заъфарон → сабз → лоҷвард
const ST=[[0,'#4a0d1f'],[.08,'#8c1530'],[.17,'#c2213d'],[.26,'#dd4a34'],[.35,'#e8762c'],[.44,'#efa527'],[.51,'#f0cf6b'],[.57,'#e9e3cf'],[.63,'#9fb98d'],[.7,'#3f8a5f'],[.77,'#12625c'],[.84,'#1b6f93'],[.91,'#234f9f'],[1,'#1a2350']].map(([t,c])=>[t,new T.Color(c)]);
export const hue=t=>{t=Math.min(1,Math.max(0,t));for(let i=1;i<ST.length;i++)if(t<=ST[i][0]){const k=(t-ST[i-1][0])/(ST[i][0]-ST[i-1][0]);return ST[i-1][1].clone().lerp(ST[i][1],k);}return ST.at(-1)[1].clone();};
const TT=['Шоҳнома','Девони Ҳофиз','Гулистон','Бӯстон','Маснавии маънавӣ','Рубоиёт','Калила ва Димна','Ҳамса','Сафарнома','Донишнома','Алгебра','Геометрия','Физика','Химия','Биология','Астрономия','География','Таърихи халқи тоҷик','Забони тоҷикӣ','Адабиёт','Ҳикояҳо','Афсонаҳои халқ','Одаму олам','Табиат','Ҷаҳони китоб','Мусиқӣ','Санъат','Математика','Информатика','Луғат','Ёддоштҳо','Баҳори аҷам','Панднома','Ғазалиёт','Қиссаҳо','Нури дониш'],AU=['Фирдавсӣ','Ҳофиз','Саъдӣ','Рӯмӣ','Хайём','Низомӣ','Рӯдакӣ','Ҷомӣ','Носири Хусрав','Сино','Айнӣ','Турсунзода'];
export const NA=8,PER=64;
export function atlases(){const out=[];for(let a=0;a<NA;a++){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');for(let i=0;i<PER;i++){const t=(a*PER+i)/(NA*PER-1),X=(i%16)*128,Y=(i/16|0)*512;spine(x,X,Y,hue(t+rr(-.018,.018)));}
 const d=x.getImageData(0,0,2048,2048),p=d.data;for(let i=0;i<p.length;i+=4){const px=(i>>2)&2047,py=(i>>2)>>11,n=(Math.random()-.5)*15+((px&1)^(py&1)?3:-3);p[i]+=n;p[i+1]+=n;p[i+2]+=n;}x.putImageData(d,0,0);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;out.push(tx);}return out;}
function spine(x,X,Y,col){x.save();x.beginPath();x.rect(X,Y,128,512);x.clip();const h={};col.getHSL(h);const mixw=(c,k)=>c.clone().lerp(new T.Color(k>0?'#fff4e2':'#0c0a14'),Math.abs(k));const base=mixw(col.clone().offsetHSL(rr(-.008,.008),rr(-.08,.03),0),rr(-.16,.13));base.getHSL(h);x.fillStyle='#'+base.getHexString();x.fillRect(X,Y,128,512);
 const light=h.l>.52,ink=light?pick(['#1b2140','#5a1222','#20302a']):pick(['#e9c878','#e9c878','#f6efe0','#f6efe0','#ffffff']),k=R(),ti=pick(TT),au=pick(AU),ff=pick(["800 F 'Geologica'","700 F 'Onest'","700 F 'Noto Serif'","600 F 'Noto Serif'","600 F 'Geologica'"]);
 const txt=(s,cy,max,size,al='center')=>{x.save();x.translate(X+64,cy);x.rotate(Math.PI/2);x.textAlign=al;x.textBaseline='middle';let z=size;do{x.font=ff.replace('F',z+'px');z-=2;}while(x.measureText(s).width>max&&z>14);x.fillStyle=ink;x.fillText(s,0,3);x.restore();};
 if(k<.3){x.fillStyle=ink;for(const y of [34,44,466,476])x.fillRect(X,Y+y,128,y%10===4?3:2);txt(ti,Y+256,360,rr(44,62)|0);}
 else if(k<.52){const b=mixw(base.clone().offsetHSL(rr(-.03,.03),0,0),light?-.55:pick([-.45,.28,-.3]));x.fillStyle='#'+b.getHexString();x.fillRect(X,Y+(R()<.5?0:352),128,160);txt(ti,Y+256,330,rr(40,56)|0);}
 else if(k<.7){txt(ti,Y+200,300,rr(46,66)|0);x.fillStyle=ink;x.fillRect(X+34,Y+392,60,3);x.save();x.globalAlpha=.85;txt(au,Y+448,96,26);x.restore();}
 else if(k<.84){x.fillStyle=ink;const n=5;for(let i=0;i<n;i++){const y=Y+36+i*110;x.fillRect(X,y,128,4);x.fillRect(X,y+9,128,1.5);}x.fillStyle='#'+mixw(base,-.35).getHexString();x.fillRect(X,Y+52,128,90);txt(ti,Y+256,190,38);}
 else {const c2='#'+mixw(base.clone().offsetHSL(rr(-.05,.05),0,0),light?-.4:.4).getHexString();x.fillStyle=c2;for(let i=0;i<7;i++){const y=Y+30+i*70;x.beginPath();x.moveTo(X+64,y);x.quadraticCurveTo(X+112,y+30,X+64,y+62);x.quadraticCurveTo(X+16,y+30,X+64,y);x.fill();}x.fillStyle='#'+base.getHexString();x.fillRect(X+14,Y+120,100,272);txt(ti,Y+256,252,46);}
 x.restore();}
const cache=new Map();
export function bookGeo(w,h,d,hard=true,uv=null){const t=hard?.28:.06,r=hard?Math.min(w*.2,.55):.05,b=w/2,g=hard?.1:0,s=new T.Shape();s.moveTo(-b,d);s.lineTo(-b,r+1);s.lineTo(-b+g,r+.55);s.lineTo(-b,r+.1);s.bezierCurveTo(-b+.02,-r*.25,-b*.45,-r*.55,0,-r*.55);s.bezierCurveTo(b*.45,-r*.55,b-.02,-r*.25,b,r+.1);s.lineTo(b-g,r+.55);s.lineTo(b,r+1);s.lineTo(b,d);s.lineTo(b-t,d);s.lineTo(b-t,r+.5);s.lineTo(-b+t,r+.5);s.lineTo(-b+t,d);s.closePath();
 const be=hard?.045:.015,G=new T.ExtrudeGeometry(s,{depth:h-2*be,bevelEnabled:true,bevelSize:be,bevelThickness:be,bevelOffset:-be,bevelSegments:1,curveSegments:4});G.translate(0,0,be);G.rotateX(-Math.PI/2);
 const N=G.toNonIndexed(),P=N.attributes.position,U=N.attributes.uv;if(uv){const [u0,v0,du,dv]=uv;for(let i=0;i<P.count;i++){const X=Math.min(.985,Math.max(.015,P.getX(i)/w+.5)),Y=Math.min(.997,Math.max(.003,P.getY(i)/h));U.setXY(i,u0+X*du,v0+Y*dv);}}
 const q=hard?.32:.02,pg=new T.BoxGeometry(w-2*t+.01,h-2*q,d-r-.5-(hard?.35:0)).toNonIndexed();pg.translate(0,h/2,-(r+.5+(d-r-.5-(hard?.35:0))/2));return [N,pg];}
export async function start({w,h,tiles=3}){const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:true});r.setSize(w,h);r.toneMapping=T.NeutralToneMapping;document.body.append(r.domElement);const pt=new WebGLPathTracer(r);pt.tiles.set(tiles,tiles);pt.renderScale=1;pt.renderDelay=0;pt.fadeDuration=0;pt.minSamples=1;pt.dynamicLowRes=false;pt.rasterizeScene=false;pt.textureSize.set(2048,2048);pt.bounces=5;pt.filterGlossyFactor=.6;return {r,pt};}
export const env=(top='#cfe2f5',mid='#ffffff',bot='#b9ab98',k=1)=>{const H=64,W=128,d=new Float32Array(W*H*4),a=new T.Color(top),m=new T.Color(mid),b=new T.Color(bot);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=y/(H-1),c=v<.5?b.clone().lerp(m,v*2):m.clone().lerp(a,(v-.5)*2),i=(y*W+x)*4;d[i]=c.r*k;d[i+1]=c.g*k;d[i+2]=c.b*k;d[i+3]=1;}const t=new T.DataTexture(d,W,H,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
export function wall({x0,x1,rows,rh=29,niche,seed=7,tx,divs=[],span}){S=seed;const g=new T.Group(),at=tx||atlases(),B=Array.from({length:NA},()=>[]),PG=[],used=new Uint8Array(NA*PER),dep=29,bt=2.1;
 const put=(G,m)=>G.forEach(q=>q.applyMatrix4(m));
 const mk=(t,wd,ht,dp)=>{let i=Math.round(Math.min(1,Math.max(0,t))*(NA*PER-1)),j=0;while(j<60){const a=i+(j&1?-1:1)*(j+1>>1);if(a>=0&&a<NA*PER&&used[a]<1+(j>30)){i=a;break;}j++;}used[i]++;const a=i/PER|0,k=i%PER,hard=R()<.72;const [c,p]=bookGeo(wd,ht,dp,hard,[(k%16)/16,1-((k/16|0)+1)/4,1/16,1/4]);return {a,c,p};};
 const [s0,s1]=span||[x0,x1];
 for(let y=rows[0];y<rows[1];y++){const Y=y*(rh+bt);const cuts=[x0,...divs.filter(d=>!(niche&&y>=niche.r0&&y<niche.r1&&d>niche.x0&&d<niche.x1)),x1];if(niche&&y>=niche.r0&&y<niche.r1)cuts.push(niche.x0,niche.x1);cuts.sort((a,b)=>a-b);
  for(let c=0;c+1<cuts.length;c++){const a=cuts[c]+1.3,b=cuts[c+1]-1.3;if(niche&&y>=niche.r0&&y<niche.r1&&a>niche.x0-1&&b<niche.x1+1)continue;if(b-a<2)continue;let x=a;
   while(x<b-1.2){const T0=(x-s0)/(s1-s0)+(y-(rows[0]+rows[1])/2)*.012;
    if(R()<.035&&b-x>26){ // дастаи хобида
     const L=rr(20,23.5);let yy=0;const n=2+(R()*4|0);for(let i=0;i<n;i++){const th=rr(2,4.2),l=L-i*rr(.2,1),{a:A,c,p}=mk(T0+rr(-.02,.02),th,l,rr(14,17));const m=new T.Matrix4().makeTranslation(x+L/2+rr(-.5,.5)+l/2,Y+yy+th/2,-2.2+rr(-.6,.6)).multiply(new T.Matrix4().makeRotationZ(Math.PI/2));put([c,p],m);B[A].push(c);PG.push(p);yy+=th+.02;if(yy>rh-8)break;}x+=L+.9;continue;}
    if(R()<.022){x+=rr(3,7);continue;}
    let wd=Math.min(rr(1.5,3.6)+(R()<.16?rr(.8,2.2):0),b-x);if(wd<1.1)break;const ht=Math.min(rh-1.6,rr(19.5,26.2)),{a:A,c,p}=mk(T0,wd,ht,rr(15,20)),lean=R()<.05&&b-x>9?rr(.05,.13):0;
    const m=new T.Matrix4().makeTranslation(x+wd/2+(lean?ht*Math.sin(lean):0),Y,-2+rr(-.9,.5)).multiply(new T.Matrix4().makeRotationZ(lean));put([c,p],m);B[A].push(c);PG.push(p);x+=wd+.03+(lean?ht*Math.sin(lean)+.3:0);}}}
 B.forEach((l,i)=>l.length&&g.add(new T.Mesh(mergeGeometries(l),new T.MeshPhysicalMaterial({map:at[i],roughness:.62,specularIntensity:.55}))));
 g.add(new T.Mesh(mergeGeometries(PG),new T.MeshStandardMaterial({color:'#efe6d2',roughness:.95})));
 const W=new T.MeshPhysicalMaterial({color:'#f4f3f0',roughness:.42,specularIntensity:.5}),bx=(a,b,y0,y1,z0,z1)=>{const q=new T.Mesh(new T.BoxGeometry(b-a,y1-y0,z1-z0),W);q.position.set((a+b)/2,(y0+y1)/2,(z0+z1)/2);g.add(q);};
 bx(x0-30,x1+30,rows[0]*(rh+bt)-60,rows[1]*(rh+bt)+40,-dep-2,-dep);
 for(let y=rows[0];y<=rows[1];y++){const Y=y*(rh+bt)-bt;if(niche&&y>niche.r0&&y<niche.r1){bx(x0-30,niche.x0,Y,Y+bt,-dep,0);bx(niche.x1,x1+30,Y,Y+bt,-dep,0);}else bx(x0-30,x1+30,Y,Y+bt,-dep,0);}
 for(const d of [x0,...divs,x1]){for(let y=rows[0];y<rows[1];y++){if(niche&&y>=niche.r0&&y<niche.r1&&d>niche.x0&&d<niche.x1)continue;const Y=y*(rh+bt);bx(d-bt/2,d+bt/2,Y,Y+rh,-dep,-.05);}}
 if(niche)for(const d of [niche.x0,niche.x1])for(let y=niche.r0;y<niche.r1;y++)bx(d-bt/2,d+bt/2,y*(rh+bt)-(y>niche.r0?bt:0),y*(rh+bt)+rh,-dep,-.05);
 return g;}
export function sun(sc,{p=[-330,300,420],size=46,k=1,to=[0,0,-10],c='#ffe6c4'}={}){const l=new T.RectAreaLight(c,k,size,size);l.position.set(...p);l.lookAt(...to);sc.add(l);return l;}
export {T};
