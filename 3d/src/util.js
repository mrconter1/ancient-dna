import * as T from 'three';
import {rng} from './data.js';
export const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k, ease=k=>k*k*(3-2*k), seg=(t,a,b)=>ease(clamp((t-a)/(b-a)));
export const smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)));
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const COL={mam:'#e8963a',bac:'#22a699',oth:'#8f7be8',dmg:'#e5345a',diff:'#3d8bfd',ele:'#8b9aa3'};
export const BASE={A:'#35c178',C:'#4d97ff',G:'#f0b414',T:"#b57bff"},PAIR={A:'T',T:'A',C:'G',G:'C'};
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y=0,z=0){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=ease(x-X),v=ease(y-Y),w=ease(z-Z);
 const l=(k)=>lerp(lerp(h3(X,Y,Z+k),h3(X+1,Y,Z+k),u),lerp(h3(X,Y+1,Z+k),h3(X+1,Y+1,Z+k),u),v);return lerp(l(0),l(1),w)*2-1}
export const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x=x*2.03+7.1;y=y*2.03+3.3;z=z*2.03+5.7;a*=.5}return s};
// Tileable grey noise for bump and roughness detail.
export function noiseTexture(n=256){const d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0,a=.5,f=8;for(let o=0;o<5;o++){const x=i/n*f,y=j/n*f,X=Math.floor(x),Y=Math.floor(y),u=ease(x-X),v=ease(y-Y),q=(p,r)=>h3((p%f),(r%f),o+3);
  s+=a*lerp(lerp(q(X,Y),q(X+1,Y),u),lerp(q(X,Y+1),q(X+1,Y+1),u),v);a*=.55;f*=2}const c=clamp(s*.95)*255,k=(j*n+i)*4;d[k]=d[k+1]=d[k+2]=c;d[k+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}

/* A DNA double helix in true proportions, in nanometres: 2 wide, 0.34 per letter, 10.5 letters a turn.
   Built letter by letter, so that setDrawRange can make it grow. The strands stop at different places: ragged broken ends. */
export function helixGeometry(n,color,dmg=[],o={}){
 const P=[],N=[],C=[],I=[],R=1,tr=o.tr||.2,G=2.35,seg2=3,rad=o.rad||6,pal=o.seq?[...o.seq].map(b=>new T.Color(BASE[b])):null;
 const main=new T.Color(color),light=main.clone().lerp(new T.Color('#fff'),.22),dc=new T.Color(COL.dmg),bad=new Set(dmg),x0=-n*.17,per=[];
 const pt=(i,ph)=>{const a=i/10.5*TAU+ph;return V(x0+i*.34,Math.cos(a)*R,Math.sin(a)*R)};
 const ring=(p,t,r,c)=>{const b=P.length/3,u=V(1,0,0).cross(t).normalize(),v=t.clone().cross(u);for(let k=0;k<rad;k++){const a=k/rad*TAU,q=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));P.push(p.x+q.x*r,p.y+q.y*r,p.z+q.z*r);N.push(q.x,q.y,q.z);C.push(c.r,c.g,c.b)}return b};
 const join=(a,b)=>{for(let k=0;k<rad;k++){const l=(k+1)%rad;I.push(a+k,a+l,b+k,a+l,b+l,b+k)}};
 const tube=(ps,r,c)=>{let last=-1;ps.forEach((p,i)=>{const t=(ps[Math.min(i+1,ps.length-1)].clone().sub(ps[Math.max(0,i-1)])).normalize();const b=ring(p,t,(i==0||i==ps.length-1)&&o.taper?r*.5:r,c);if(last>=0)join(last,b);last=b})};
 const ball=(p,r,c)=>{const s=new T.IcosahedronGeometry(r,1),b=P.length/3,a=s.attributes.position;for(let i=0;i<a.count;i++){const q=V().fromBufferAttribute(a,i);P.push(p.x+q.x,p.y+q.y,p.z+q.z);q.normalize();N.push(q.x,q.y,q.z);C.push(c.r,c.g,c.b);I.push(b+i)}};
 const jag=o.clean?0:3;
 for(let i=0;i<n;i++){
  const arc=ph=>Array.from({length:seg2+1},(_,k)=>pt(i+k/seg2,ph));
  if(i<n-jag)tube(arc(0),tr,main);if(i>=jag)tube(arc(G),tr,main);
  const a=pt(i+.5,0),b=pt(i+.5,G),m=a.clone().lerp(b,.5);
  if(bad.has(i)){tube([a,m],.17,dc);ball(i<n/2?a:b,.52,dc)}
  else{const c1=pal?pal[i]:light,c2=o.pair?new T.Color(BASE[PAIR[o.seq[i]]]):c1;if(i<n-jag)tube([a,m],o.pair?.15:.11,c1);if(i>=jag)tube([b,m],o.pair?.15:.11,c2)}
  per.push(I.length)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.userData.per=per;return g}
export const helixMaterial=(o={})=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.38,clearcoat:.5,clearcoatRoughness:.3,...o});

export function dots(count,fn,{color='#fff',size=2,opacity=.8,blend=T.NormalBlending}={}){ // soft round points; fn(i) gives position and the shader adds motion
 const p=new Float32Array(count*3),c=new Float32Array(count*3),col=new T.Color(color);for(let i=0;i<count;i++){const v=fn(i);p.set([v.x,v.y,v.z],i*3);c.set([col.r,col.g,col.b],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aCol',new T.BufferAttribute(c,3));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,uniforms:{uS:{value:size},uO:{value:opacity},uH:{value:500},uV:{value:V()},uB:{value:V(0,0,0)},uMin:{value:V()}},
  vertexShader:`attribute vec3 aCol;varying vec3 vC;uniform float uS,uH;uniform vec3 uV,uB,uMin;void main(){vC=aCol;vec3 p=position+uV;if(uB.x>0.)p=uMin+mod(p-uMin,uB);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=max(1.5,uS*uH*projectionMatrix[1][1]*.5/max(.001,-q.z));}`,
  fragmentShader:`varying vec3 vC;uniform float uO;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vC,uO*(1.-d*d));}`});
 const o=new T.Points(g,m);o.frustumCulled=false;o.onBeforeRender=(r)=>{m.uniforms.uH.value=r.getCurrentViewport(VP).w};return o}
export function backdrop(top,mid,bot,r=400){const m=new T.Mesh(new T.SphereGeometry(r,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(top)},b:{value:new T.Color(mid)},c:{value:new T.Color(bot)}},
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b,c;void main(){vec3 k=h>0.?mix(b,a,pow(min(1.,h*1.6),.7)):mix(b,c,pow(min(1.,-h*2.),.7));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}));m.renderOrder=-10;m.frustumCulled=false;return m}
export function sun(scene,color,i,pos,ext,size=2048){const l=new T.DirectionalLight(color,i);l.position.set(...pos);l.castShadow=true;l.shadow.mapSize.set(size,size);const c=l.shadow.camera;c.left=c.bottom=-ext;c.right=c.top=ext;c.near=.01;c.far=l.position.length()*3;l.shadow.normalBias=ext*.004;l.shadow.bias=-.0005;scene.add(l,l.target);return l}
const VP=new T.Vector4();
export const rand=rng;
