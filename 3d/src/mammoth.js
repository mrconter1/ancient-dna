import * as T from 'three';
import {V,clamp,lerp,smooth,noise,TAU} from './util.js';
/* The living mammoth: a body grown around the proportions of the scanned skeleton, with layered fur. Metres; feet at y=0, facing +x. */
const E=(x,y,z,a,b,c,k=.16)=>({e:1,p:[x,y,z],r:[a,b,c],k}), K=(a,b,r1,r2,k=.12)=>({p:a,q:b,r1,r2,k});
const prims=[E(-.62,2.13,0,1.38,.93,.8),E(.0,2.72,0,.78,.66,.55,.25),E(-1.42,2.02,0,.68,.82,.68,.2),E(-.4,1.6,0,1.2,.55,.66,.2),
 K([.3,2.62,0],[1.05,2.78,0],.62,.48,.22),E(1.18,2.8,0,.45,.6,.43,.18),E(1.08,3.33,0,.33,.34,.31,.16),K([1.42,2.62,0],[1.62,2.2,0],.3,.24,.14),
 K([1.62,2.2,0],[1.72,1.7,0],.23,.19,.06),K([1.72,1.7,0],[1.74,1.15,0],.19,.15,.05),K([1.74,1.15,0],[1.8,.68,0],.15,.12,.05),K([1.8,.68,0],[1.98,.4,0],.12,.1,.05),K([1.98,.4,0],[2.2,.42,0],.1,.075,.05),
 K([-1.98,2.35,0],[-2.2,1.5,0],.09,.05,.1)];
for(const s of [1,-1]){prims.push(K([.32,2.0,s*.42],[.5,1.0,s*.42],.34,.235,.16),K([.5,1.0,s*.42],[.52,.12,s*.42],.225,.255,.06),K([-1.45,1.75,s*.42],[-1.28,1.0,s*.42],.42,.25,.16),K([-1.28,1.0,s*.42],[-1.5,.12,s*.42],.225,.25,.06),E(.92,2.68,s*.5,.17,.3,.07,.05),K([1.36,2.45,s*.16],[1.56,2.24,s*.24],.16,.15,.08))}
function sdf(x,y,z){let d=9;for(const p of prims){let q;if(p.e){const a=(x-p.p[0])/p.r[0],b=(y-p.p[1])/p.r[1],c=(z-p.p[2])/p.r[2],k0=Math.hypot(a,b,c),k1=Math.hypot(a/p.r[0],b/p.r[1],c/p.r[2]);q=k1<1e-6?-1:k0*(k0-1)/k1}
  else{const ax=p.q[0]-p.p[0],ay=p.q[1]-p.p[1],az=p.q[2]-p.p[2],px=x-p.p[0],py=y-p.p[1],pz=z-p.p[2],h=clamp((px*ax+py*ay+pz*az)/(ax*ax+ay*ay+az*az));q=Math.hypot(px-ax*h,py-ay*h,pz-az*h)-lerp(p.r1,p.r2,h)}
  const h=Math.max(p.k-Math.abs(d-q),0)/p.k;d=Math.min(d,q)-h*h*p.k*.25}return Math.max(d,.015-y)}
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
  l=lerp(l,.5,body*smooth(2.0,1.45,y)*smooth(1.0,1.25,y)*(.4+.6*smooth(.2,.5,Math.abs(z))));           // the long belly skirt
  l=lerp(l,.05,smooth(1.35,1.6,x));l=lerp(l,.09,smooth(1.0,1.3,x)*smooth(3.3,2.9,y));l=lerp(l,.2,smooth(3.35,3.55,y)); // face, trunk, crown
  if(y<1.15&&x<1)l=lerp(.035,.17,smooth(.12,.8,y));if(x<-2.02&&y<2.2)l=.16;F.push(l)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aLen',new T.Float32BufferAttribute(F,1));g.setIndex(I);return g}
export function livingMammoth(quality){
 const shells=quality?26:18,g=skin(quality?.045:.055),ig=new T.InstancedBufferGeometry();ig.index=g.index;for(const k in g.attributes)ig.setAttribute(k,g.attributes[k]);
 ig.instanceCount=shells;ig.setAttribute('aShell',new T.InstancedBufferAttribute(Float32Array.from({length:shells},(_,i)=>i/(shells-1)),1));
 const u={uT:{value:0},uSweep:{value:9},uL:{value:V(.5,.7,.6).normalize()}};
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`
  attribute float aLen,aShell;varying vec3 vP,vN,vV;varying float vS,vLen,vC;uniform float uT;
  float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}
  float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){vec3 p=position;vP=p;vS=aShell;vLen=aLen;vC=ns(p*vec3(7.,2.4,7.));
   float l=aLen*(.62+.75*vC),h=aShell;float w=sin(uT*1.3+p.x*2.+p.y)*.05*h;
   vec3 lay=normal*(.55-.28*h)+vec3(-.16+w,-1.05*h,w*.6);
   p+=lay*l*h*1.05;p.y=max(p.y,.01);
   float br=sin(uT*1.1)*.012*smoothstep(1.,2.,position.y);p+=normal*br*step(position.x,.7);
   float hd=smoothstep(1.35,2.1,position.x)*smoothstep(2.6,.4,position.y);p.z+=sin(uT*.8)*.16*hd;
   vec4 q=modelViewMatrix*vec4(p,1.);vV=-q.xyz;vN=normalize(normalMatrix*normalize(normal+vec3(0.,.12,0.)));gl_Position=projectionMatrix*q;}`,
  fragmentShader:`
  varying vec3 vP,vN,vV;varying float vS,vLen,vC;uniform float uSweep;uniform vec3 uL;
  float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}
  void main(){float edge=uSweep+(hs(floor(vP*26.))-.5)*.22;if(vP.y>edge)discard;
   vec3 g=vP*vec3(74.,44.,74.)+.35*sin(vP.zxy*37.);vec3 c=floor(g),f=fract(g)-.5;float r=hs(c),tip=.55+.45*r;f-=(vec3(hs(c+3.1),hs(c+7.7),hs(c+5.3))-.5)*.5;
   if(vS>.02){if(vS>tip)discard;float w=.62*(1.-vS/tip*.75);if(length(f)>w)discard;}
   vec3 n=normalize(vN);if(!gl_FrontFacing&&vS<.02)n=-n;vec3 L=normalize((viewMatrix*vec4(uL,0.)).xyz),E=normalize(vV);
   vec3 root=vec3(.075,.036,.018),mid=vec3(.27,.125,.05),lit=vec3(.52,.29,.13);
   vec3 col=mix(root,mix(mid,lit,r*.3+vC*.6),smoothstep(0.,.9,vS+.12));if(vLen<.07)col=mix(col,vec3(.17,.10,.065),.7);
   float d=pow(dot(n,L)*.5+.5,1.7),rim=pow(1.-max(dot(n,E),0.),3.);
   float ao=.38+.62*vS;if(vLen<.07)ao=.9;
   vec3 o=col*(vec3(1.9,1.72,1.45)*d+vec3(.32,.42,.55)*(.5+.5*n.y))*ao+rim*vec3(.32,.36,.42)*vS*.55;
   gl_FragColor=vec4(o,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const o=new T.Mesh(ig,m),grp=new T.Group();o.frustumCulled=false;grp.add(o);
 const eye=new T.MeshPhysicalMaterial({color:'#1a0d06',roughness:.08,clearcoat:1}),extras=new T.Group();
 for(const s of [1,-1]){const e=new T.Mesh(new T.SphereGeometry(.05,20,14),eye);e.position.set(1.47,2.83,s*.335);extras.add(e);
  const lid=new T.Mesh(new T.TorusGeometry(.055,.02,8,20),new T.MeshStandardMaterial({color:'#3a2214',roughness:.9}));lid.position.copy(e.position);lid.position.z+=s*.01;extras.add(lid)}
 const nail=new T.MeshStandardMaterial({color:'#b9a78a',roughness:.6}),ng=new T.SphereGeometry(.055,12,8);
 for(const s of [1,-1])for(const x of [.52,-1.5])for(const a of [-.6,0,.6]){const e=new T.Mesh(ng,nail);e.position.set(x+Math.cos(a)*.265,.06,s*.42+Math.sin(a)*.265);e.scale.set(.6,1.1,1);e.rotation.y=-a;extras.add(e)}
 grp.add(extras);return{group:grp,sweep(y,t){u.uSweep.value=y;u.uT.value=t;o.visible=y>0;extras.children.forEach(e=>e.visible=e.position.y<y)}}}
