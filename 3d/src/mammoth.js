import * as T from 'three';
import {V,clamp,lerp,smooth,noise,TAU} from './util.js';
/* The living mammoth: a body grown around the proportions of the scanned skeleton, with layered fur. Metres; feet at y=0, facing +x. */
const E=(x,y,z,a,b,c,k=.16)=>({e:1,p:[x,y,z],r:[a,b,c],k}), K=(a,b,r1,r2,k=.12)=>({p:a,q:b,r1,r2,k});
const prims=[E(-.62,2.13,0,1.38,.93,.8),E(.0,2.72,0,.78,.66,.55,.25),E(-1.42,2.02,0,.68,.82,.68,.2),E(-.4,1.6,0,1.2,.55,.66,.2),
 K([.3,2.62,0],[1.05,2.78,0],.62,.48,.22),E(1.18,2.8,0,.45,.6,.43,.18),E(1.08,3.27,0,.35,.34,.37,.18),E(-.62,2.5,0,1.0,.68,.6,.2),K([1.42,2.62,0],[1.62,2.2,0],.3,.24,.14),
 K([1.62,2.2,0],[1.72,1.7,0],.23,.19,.06),K([1.72,1.7,0],[1.74,1.15,0],.19,.15,.05),K([1.74,1.15,0],[1.8,.68,0],.15,.12,.05),K([1.8,.68,0],[1.98,.4,0],.12,.1,.05),K([1.98,.4,0],[2.2,.42,0],.1,.075,.05),
 K([-1.8,2.4,0],[-2.14,1.35,0],.1,.05,.1)];
for(const s of [1,-1]){prims.push(K([.36,2.05,s*.39],[.38,1.2,s*.37],.34,.24,.16),K([.38,1.2,s*.37],[.47,.12,s*.31],.225,.24,.06),K([-1.6,1.85,s*.4],[-1.6,1.1,s*.39],.42,.26,.16),K([-1.6,1.1,s*.39],[-1.68,.12,s*.37],.235,.25,.06),E(.92,2.68,s*.5,.17,.3,.07,.05),K([1.36,2.45,s*.16],[1.56,2.24,s*.24],.16,.15,.08))}
function sdf(x,y,z){let d=9;for(const p of prims){let q;if(p.e){const a=(x-p.p[0])/p.r[0],b=(y-p.p[1])/p.r[1],c=(z-p.p[2])/p.r[2],k0=Math.hypot(a,b,c),k1=Math.hypot(a/p.r[0],b/p.r[1],c/p.r[2]);q=k1<1e-6?-1:k0*(k0-1)/k1}
  else{const ax=p.q[0]-p.p[0],ay=p.q[1]-p.p[1],az=p.q[2]-p.p[2],px=x-p.p[0],py=y-p.p[1],pz=z-p.p[2],h=clamp((px*ax+py*ay+pz*az)/(ax*ax+ay*ay+az*az));q=Math.hypot(px-ax*h,py-ay*h,pz-az*h)-lerp(p.r1,p.r2,h)}
  const h=Math.max(p.k-Math.abs(d-q),0)/p.k;d=Math.min(d,q)-h*h*p.k*.25}return Math.max(d,.015-y)}
// the eye: small and set into the side of the head
const EX=1.43,EY=2.82;let EZ=.6;while(sdf(EX,EY,EZ)>0)EZ-=.002;
function skin(cell){ // naive surface nets
 const lo=[-2.4,-.08,-1.05],n=[4.85,3.95,2.1].map(v=>Math.ceil(v/cell)+1),[X,Y,Z]=n,f=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)f[id(i,j,k)]=sdf(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell);
 const vi=new Int32Array(X*Y*Z).fill(-1),P=[],I=[];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let s=0,x=0,y=0,z=0;const c=[];for(let m=0;m<8;m++)c.push(f[id(i+(m&1),j+(m>>1&1),k+(m>>2))]);
  if(c.every(v=>v<0)||c.every(v=>v>=0))continue;for(let a=0;a<8;a++)for(const b of [1,2,4]){if(a&b)continue;const u=c[a],w=c[a|b];if((u<0)==(w<0))continue;const t=u/(u-w);x+=(a&1)+(b==1?t:0);y+=(a>>1&1)+(b==2?t:0);z+=(a>>2)+(b==4?t:0);s++}
  vi[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/s)*cell,lo[1]+(j+y/s)*cell,lo[2]+(k+z/s)*cell)}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)};
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const u=f[id(i,j,k)]<0;
  if(u!=f[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!u);
  if(u!=f[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!u);
  if(u!=f[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!u)}
 const N=[],F=[],e=.02;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],v=V(sdf(x+e,y,z)-sdf(x-e,y,z),sdf(x,y+e,z)-sdf(x,y-e,z),sdf(x,y,z+e)-sdf(x,y,z-e)).normalize();N.push(v.x,v.y,v.z);
  let l=.17;const body=smooth(-2.1,-1.7,x)*(1-smooth(.55,.9,x));
  l=lerp(l,.38,body*smooth(2.0,1.45,y)*smooth(1.0,1.25,y)*(.4+.6*smooth(.2,.5,Math.abs(z))));           // the long belly skirt
  l=lerp(l,.05,smooth(1.35,1.6,x));l=lerp(l,.09,smooth(1.0,1.3,x)*smooth(3.3,2.9,y));l=lerp(l,.2,smooth(3.35,3.55,y)); // face, trunk, crown
  if(y<1.15&&x<1)l=lerp(.035,.17,smooth(.12,.8,y));if(x<-2.02&&y<2.2)l=.16;if(Math.abs(z)>.12)l=lerp(l,.02,smooth(.12,.05,Math.hypot((x-EX)*.8,y-EY)));F.push(l)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aLen',new T.Float32BufferAttribute(F,1));g.setIndex(I);return g}
const DUTY=.68,REACH=.5; // each foot is on the ground for about two thirds of the step cycle
/* One step cycle of a foot: it stays planted while the body passes over it, then swings forward with a bent knee. */
function foot(c){c-=Math.floor(c);if(c<DUTY)return[lerp(REACH,-REACH,c/DUTY),0];const k=(c-DUTY)/(1-DUTY),e=k*k*(3-2*k);return[lerp(-REACH,REACH,e),Math.sin(Math.PI*k)]}
const legPhase=(x,z)=>x>-.5?(z>0?.25:.75):(z>0?0:.5); // hind foot, then the front foot on the same side
// the skeleton stands in mid-stride; at rest the living animal takes the same pose (offset of each foot)
const restFoot=(x,z)=>x>-.5?(z>0?-.33:.34):(z>0?-.30:.31);
const STIR=`uniform float uT,uWalk,uPh,uAlive;
  vec3 stir(vec3 a){vec3 d=vec3(0.);
   if(a.x<1.05){float side=smoothstep(.01,.07,abs(a.z)),front=step(-.5,a.x),leg=side*mix(smoothstep(-.6,-1.,a.x),smoothstep(-.35,.05,a.x),front),right=step(0.,a.z);
    float c=fract(uPh+mix(mix(.5,0.,right),mix(.75,.25,right),front)),k=clamp((c-.68)/.32,0.,1.),e=k*k*(3.-2.*k),fx=c<.68?mix(.5,-.5,c/.68):mix(-.5,.5,e),sw=c<.68?0.:sin(3.14159*k);
    float rest=mix(mix(.31,-.30,right),mix(.34,-.33,right),front);
    float h=clamp((2.05-a.y)/2.05,0.,1.),bend=sin(3.14159*clamp((1.75-a.y)/1.75,0.,1.));
    d.x+=leg*(mix(rest,fx,uWalk)*pow(h,1.25)+uWalk*sw*(.2*bend-mix(.10,.16,front)*smoothstep(.75,1.,h)));d.y+=leg*uWalk*sw*.17*smoothstep(.25,.8,h);}
   float tr=smoothstep(1.32,1.52,a.x)*smoothstep(2.35,.3,a.y);float q=tr*tr*uAlive;
   d.z+=q*(.36*sin(uT*1.15-tr*1.5)+.07*sin(uT*2.3+1.));d.x+=q*.17*sin(uT*.85-tr*1.9+.6);d.y+=q*(.05+.06*sin(uT*.6-tr));return d;}
  `,DECAY=`float decay(vec3 p){vec3 z=p*3.1;return (.5+.22*(sin(z.x*1.7+z.y)+sin(z.y*2.1-z.z*1.3)*.7+sin(z.z*2.7+z.x*1.9)*.5))*.8+.1;}
  `;
/* Long guard hairs: thousands of hanging locks, each a curved ribbon that is split into single hairs with uneven tips. */
function locks(g,u,count){
 const P=g.attributes.position,N=g.attributes.normal,F=g.attributes.aLen,SEG=7,v=[],ix=[];for(let i=0;i<=SEG;i++){v.push(-.5,i/SEG,0,.5,i/SEG,0);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}
 const ig=new T.InstancedBufferGeometry();ig.setIndex(ix);ig.setAttribute('position',new T.Float32BufferAttribute(v,3));const A=new Float32Array(count*3),B=new Float32Array(count*3),C=new Float32Array(count*4);let n=0,k=0,s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 while(n<count&&k++<count*6){const i=r()*P.count|0,f=F.getX(i),x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(f<.045||y<.22)continue;
  const ex=x-EX,ey=y-EY,er=Math.hypot(ex*.75,ey),atEye=Math.abs(z)>.12&&er<.42;if(atEye&&er<.05)continue;
  const face=smooth(1.15,1.4,x),leg=y<1.15&&x<1?1:0,crown=smooth(3.35,3.55,y);let L=.2+f*.95;L=lerp(L,.10+.05*r(),face*(1-crown));if(x>1.5)L=.09;if(leg)L=Math.min(.34,y*.32);if(crown)L=.42;L*=.7+r()*.6;
  // the hair gets shorter and finer towards the eye, and the locks above it end like a brow just over the lid
  if(atEye){L=Math.min(L,.035+Math.max(0,er-.05)*.55);if(ey>0&&Math.abs(ex+ey*.25)<.13)L=Math.min(L,Math.max(.03,(ey-.035)*.8))}
  A.set([x,y,z],n*3);B.set([N.getX(i),N.getY(i),N.getZ(i)],n*3);C.set([L,r(),r(),r()],n*4);n++}
 ig.instanceCount=n;ig.setAttribute('aRoot',new T.InstancedBufferAttribute(A,3));ig.setAttribute('aNor',new T.InstancedBufferAttribute(B,3));ig.setAttribute('aR',new T.InstancedBufferAttribute(C,4));
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`attribute vec3 aRoot,aNor;attribute vec4 aR;varying vec3 vRoot,vN,vT,vV;varying vec2 vUv;varying vec4 vR;
  ${STIR}
  void main(){float h=position.y,L=aR.x;vec3 n=normalize(aNor),down=normalize(vec3(-.32+(aR.y-.5)*.75,-1.,(aR.z-.5)*.7));
   vec3 c=down-n*dot(down,n);c=normalize(c+vec3(-.25,-.02,0.)*(1.-length(c))+1e-4);
   float lift=.34+.22*aR.w;vec3 p=aRoot+n*(.02+L*lift*(h-.55*h*h))+c*L*h*(1.-.18*h)+vec3(0.,-1.,0.)*L*.42*h*h;
   vec3 side=normalize(cross(c,n));float wave=sin(h*(5.+4.*aR.y)+aR.z*6.3)*.05*L*h+sin(uT*1.4+aRoot.x*2.+aRoot.y)*.025*h*L;p+=side*wave+n*cos(h*6.+aR.w*6.3)*.022*L*h;
   vec3 t=normalize(n*lift*(1.-1.1*h)+c*(1.-.36*h)-vec3(0.,.84*h,0.)*L+1e-4);
   float w=(.05+.035*aR.z)*mix(.55,1.,smoothstep(.08,.3,L))*(1.-.62*h*h);p+=side*position.x*w+n*(.25-position.x*position.x)*w*.5;
   p.y=max(p.y,.02);p+=stir(aRoot);vRoot=aRoot;vR=aR;vUv=vec2(position.x+.5,h);vN=normalize(normalMatrix*normalize(n+side*position.x*1.1+vec3(0.,.1,0.)));vT=normalize(normalMatrix*t);
   vec4 q=modelViewMatrix*vec4(p,1.);vV=-q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`varying vec3 vRoot,vN,vT,vV;varying vec2 vUv;varying vec4 vR;uniform float uSweep,uRot;uniform vec3 uL,uWin; // uWin: a round opening in the cheek

  float h1(float x){return fract(sin(x*127.1)*43758.5453);}
  ${DECAY}
  void main(){if(vRoot.y>uSweep||(vRoot.z>0.&&distance(vRoot.xy,uWin.xy)<uWin.z))discard;if(uRot>0.&&decay(vRoot)<uRot+.08)discard;
   float h=vUv.y,x=vUv.x*11.+sin(h*7.+vR.y*6.)*.5,k=floor(x),id=h1(k+vR.z*91.),edge=abs(fract(x)-.5),fine=1.-smoothstep(.5,1.3,fwidth(vUv.x*11.));
   if(h>.5+.5*id)discard;if(edge>.5-.42*fine*smoothstep(.25,1.,h)*(1.-.4*id))discard;
   vec3 n=normalize(vN),L=normalize((viewMatrix*vec4(uL,0.)).xyz),E=normalize(vV),t=normalize(vT);
   vec3 dark=vec3(.045,.024,.014),mid=vec3(.125,.062,.031),ging=vec3(.27,.138,.066);
   vec3 col=mix(dark,mix(mid,ging,clamp(vR.w*.75+id*.4-.12,0.,1.)),smoothstep(-.1,.75,h));col*=.78+.4*id;col*=1.-.35*fine*smoothstep(.3,.5,edge);
   float d=pow(clamp(dot(n,L)*.5+.5,0.,1.),1.6),tl=dot(t,normalize(L+E)),sp=pow(sqrt(max(0.,1.-tl*tl)),38.)*clamp(dot(n,L)+.35,0.,1.);
   float ao=mix(.42,1.,smoothstep(0.,.6,h)),rim=pow(1.-abs(dot(n,E)),3.)*h;
   vec3 o=col*(vec3(2.05,1.84,1.52)*d+vec3(.32,.42,.55)*(.5+.5*n.y))*ao+vec3(.34,.25,.16)*sp*.38*(.5+id)+rim*vec3(.2,.2,.2)*.35;
   gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});const o=new T.Mesh(ig,m);o.frustumCulled=false;return o}
const cache={};
export function livingMammoth(quality){
 const shells=quality?13:9,g=cache[quality]||(cache[quality]=skin(quality?.045:.055)),ig=new T.InstancedBufferGeometry();ig.index=g.index;for(const k in g.attributes)ig.setAttribute(k,g.attributes[k]);
 ig.instanceCount=shells;ig.setAttribute('aShell',new T.InstancedBufferAttribute(Float32Array.from({length:shells},(_,i)=>i/(shells-1)),1));
 const u={uT:{value:0},uSweep:{value:9},uWalk:{value:0},uAlive:{value:1},uPh:{value:0},uRot:{value:0},uWin:{value:V(1.1,2.55,0)},uL:{value:V(.5,.7,.6).normalize()}};
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`
  attribute float aLen,aShell;varying vec3 vP,vN,vV;varying float vS,vLen,vC;
  ${STIR}
  float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}
  float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){vec3 p=position;vP=p;vS=aShell;vLen=aLen;vC=ns(p*vec3(7.,2.4,7.));
   float l=aLen*(.62+.75*vC),h=aShell;float w=sin(uT*1.3+p.x*2.+p.y)*.05*h;
   vec3 lay=normal*(.55-.28*h)+vec3(-.16+w,-1.05*h,w*.6);
   p+=lay*l*h*.72;p.y=max(p.y,.01);
   p+=stir(position);
   vec4 q=modelViewMatrix*vec4(p,1.);vV=-q.xyz;vN=normalize(normalMatrix*normalize(normal+vec3(0.,.12,0.)));gl_Position=projectionMatrix*q;}`,
  fragmentShader:`
  varying vec3 vP,vN,vV;varying float vS,vLen,vC;uniform float uSweep,uRot;uniform vec3 uL,uWin; // uWin: a round opening in the cheek

  float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}
  void main(){float edge=uSweep+(hs(floor(vP*26.))-.5)*.22;if(vP.y>edge)discard;
   if(vP.z>0.&&distance(vP.xy,uWin.xy)<uWin.z)discard;
   if(uRot>0.){vec3 z=vP*3.1;float m=.5+.22*(sin(z.x*1.7+z.y)+sin(z.y*2.1-z.z*1.3)*.7+sin(z.z*2.7+z.x*1.9)*.5)+.12*(hs(floor(vP*30.))-.5);if(m*.8+.1<uRot-(1.-vS)*.12)discard;}
   vec3 g=vP*vec3(74.,44.,74.)+.35*sin(vP.zxy*37.);vec3 c=floor(g),f=fract(g)-.5;float r=hs(c),tip=.55+.45*r;f-=(vec3(hs(c+3.1),hs(c+7.7),hs(c+5.3))-.5)*.5;
   if(vS>.02){if(vS>tip)discard;float w=.62*(1.-vS/tip*.75);if(length(f)>w)discard;}
   vec3 n=normalize(vN);if(!gl_FrontFacing&&vS<.02)n=-n;vec3 L=normalize((viewMatrix*vec4(uL,0.)).xyz),E=normalize(vV);
   vec3 root=vec3(.075,.036,.018),mid=vec3(.27,.125,.05),lit=vec3(.52,.29,.13);
   vec3 col=mix(root,mix(mid,lit,r*.3+vC*.6),smoothstep(0.,.9,vS+.12));if(vLen<.07)col=mix(col,vec3(.17,.10,.065),.7);
   float d=pow(dot(n,L)*.5+.5,1.7),rim=pow(1.-max(dot(n,E),0.),3.);
   float ao=.26+.42*vS;if(vLen<.07)ao=.9;
   vec3 o=col*(vec3(1.9,1.72,1.45)*d+vec3(.32,.42,.55)*(.5+.5*n.y))*ao+rim*vec3(.32,.36,.42)*vS*.55;
   gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const o=new T.Mesh(ig,m),grp=new T.Group(),hair=locks(g,u,quality?30000:15000);o.frustumCulled=false;grp.add(o,hair);
 const eye=new T.MeshPhysicalMaterial({color:'#2a1408',roughness:.05,clearcoat:1}),extras=new T.Group();
 const lidM=new T.MeshStandardMaterial({color:'#2b1a10',roughness:.75,side:T.DoubleSide}),lashM=new T.MeshStandardMaterial({color:'#120a05',roughness:.8,side:T.DoubleSide});
 const nx=(sdf(EX+.02,EY,EZ)-sdf(EX-.02,EY,EZ)),nz=(sdf(EX,EY,EZ+.02)-sdf(EX,EY,EZ-.02)),turn=Math.atan2(nx,nz);
 for(const s of [1,-1]){const e=new T.Group();e.position.set(EX,EY,s*(EZ-.012));e.rotation.y=s>0?turn:Math.PI-turn;e.scale.set(1.3,1,.8);
  e.add(new T.Mesh(new T.SphereGeometry(.034,28,20),eye));
  // two lids that leave an almond-shaped opening, with folds of skin outside them
  const half=(rad,a,b,t)=>{const m=new T.Mesh(new T.SphereGeometry(rad,28,12,0,Math.PI,a,b),lidM);m.rotation.x=t;e.add(m)};
  half(.038,0,1.22,.12);half(.0375,Math.PI-1.1,1.1,-.06);
  for(const [q,y,w] of [[.047,.004,.006],[.056,.007,.005]]){const m=new T.Mesh(new T.TorusGeometry(q,w,8,28,Math.PI*.8),lidM);m.rotation.z=Math.PI*.1;m.position.set(0,y,.008);e.add(m)}
  for(const [q,w] of [[.045,.006],[.054,.005]]){const m=new T.Mesh(new T.TorusGeometry(q,w,8,28,Math.PI*.7),lidM);m.rotation.z=Math.PI*1.15;m.position.set(0,0,.006);e.add(m)}
  for(let k=0;k<16;k++){const a=.35+k/15*2.4,l=.026+.01*Math.sin(k*2.3),m=new T.Mesh(new T.ConeGeometry(.0016,l,4),lashM);m.position.set(Math.cos(a)*.034,.012+Math.sin(a)*.004,.034+Math.sin(a)*.008);m.rotation.set(1.35,0,-Math.cos(a)*.5);e.add(m)}
  extras.add(e)}
 const nail=new T.MeshStandardMaterial({color:'#b9a78a',roughness:.6}),ng=new T.SphereGeometry(.055,12,8);
 for(const s of [1,-1])for(const x of [.47,-1.68])for(const a of [-.6,0,.6]){const e=new T.Mesh(ng,nail);e.position.set(x+Math.cos(a)*.265,.06,s*(x>0?.31:.37)+Math.sin(a)*.255);e.scale.set(.6,1.1,1);e.rotation.y=-a;extras.add(e)}
 grp.add(extras);// shadows follow the moving legs and trunk
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});depth.onBeforeCompile=q=>{for(const k of ['uT','uWalk','uPh','uAlive'])q.uniforms[k]=u[k];q.vertexShader=STIR+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=stir(position);')};
 const api={group:grp,skinGeo:g,depth,win(k){u.uWin.value.z=k;if(k>.38)extras.children.forEach(e=>{if(e.position.y>2.6)e.visible=false})},rot(k){u.uRot.value=k;if(k>.3)extras.children.forEach(e=>e.visible=false)},pose(w,ph,alive=1){u.uWalk.value=w;u.uPh.value=ph;u.uAlive.value=alive;extras.children.forEach(e=>{const b=e.userData.b||(e.userData.b=e.position.clone());if(b.y>1)return;const [x,l]=foot(ph+legPhase(b.x,b.z));e.position.x=b.x+(1-w)*restFoot(b.x,b.z)*.97+w*(x*.98-l*(b.x>-.5?.16:.10));e.position.y=b.y+w*l*.17})},sweep(y,t){u.uSweep.value=y;u.uT.value=t;o.visible=hair.visible=y>0;extras.children.forEach(e=>e.visible=e.position.y<y)}};api.pose(0,0);return api}