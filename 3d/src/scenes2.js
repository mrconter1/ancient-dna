// Steps 6 to 10: the mixture, the reading machine and the computer's work.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {V,TAU,clamp,lerp,ease,seg,rand,COL,BASE,helixGeometry,helixMaterial,dots,backdrop,sun} from './util.js';
import {D,L,HOLES,DIFF,hero,READ,READDMG} from './data.js';
import {livingMammoth} from './mammoth.js';

export function mixture(R){
 const s=new T.Scene();s.background=new T.Color('#0f3444');s.fog=new T.Fog('#0f3444',95,235);s.add(backdrop('#2b7288','#154657','#071c26',400));s.environment=R.env;s.environmentIntensity=.5;
 s.add(new T.HemisphereLight('#c9f0ff','#0a2530',1.1));const l=new T.DirectionalLight('#fff1d8',1.9);l.position.set(-20,40,40);s.add(l);const bl=new T.DirectionalLight('#59c8e8',1.6);bl.position.set(30,-10,-30);s.add(bl);
 const r=rand(8),ms=D.pieces.filter(p=>p!==hero),hm=helixMaterial(),A=[];
 for(let i=0;i<(R.hi?62:46);i++){const m=i%4==1,p=m?ms[i%ms.length]:D.others[i%D.others.length],h=new T.Mesh(helixGeometry(p.n,COL[p.kind],p.dmg,{rad:5}),hm);let x,y,z;do{x=(r()-.5)*104;y=(r()-.5)*74;z=-72+r()*84}while(z>-30&&Math.hypot(x,y*1.3)<24);
  h.position.set(x,y,z);h.rotation.set(r()*TAU,(r()-.5)*1.5,r()*TAU);s.add(h);A.push({h,p:h.position.clone(),ph:r()*TAU,w:V((r()-.5)*.22,(r()-.5)*.14,(r()-.5)*.14)})}
 const h=new T.Mesh(helixGeometry(hero.n,COL.mam,hero.dmg,{rad:10}),helixMaterial({emissive:'#5a2a00',emissiveIntensity:.35}));s.add(h);h.scale.setScalar(1.35);
 const lamp=new T.PointLight('#ffc27a',160,45,1.7);s.add(lamp);const halo=dots(1,()=>V(),{color:'#ff9f3e',size:46,opacity:.1,blend:T.AdditiveBlending});s.add(halo);
 const mo=dots(420,()=>V((r()-.5)*120,(r()-.5)*90,-70+r()*100),{color:'#bfe9f5',size:.5,opacity:.35});s.add(mo);
 return{scene:s,update(t){for(const a of A){a.h.position.set(a.p.x+Math.sin(t*.3+a.ph)*2.2,a.p.y+Math.cos(t*.26+a.ph)*2,a.p.z+Math.sin(t*.2+a.ph*2)*2);a.h.rotation.x+=a.w.x*.03;a.h.rotation.z+=a.w.z*.03;a.h.rotation.y+=a.w.y*.03}
   h.position.set(Math.sin(t*.35)*1.2,Math.cos(t*.4)*1,14);h.rotation.set(t*.55,-.35+Math.sin(t*.25)*.25,-.22+Math.sin(t*.3)*.12);halo.position.copy(h.position).add(V(0,0,-3));lamp.position.set(h.position.x,h.position.y+7,h.position.z+7);mo.material.uniforms.uV.value.set(Math.sin(t*.1)*4,t*.35%3,0)},
  cam(t){const k=seg(t,0,3);return{t:[0,0,lerp(-20,8,k)],d:[lerp(.5,.0,k)+Math.sin(t*.14)*.14,lerp(.25,.05,k)+Math.sin(t*.11)*.07,1],w:lerp(74,44,k),h:lerp(66,40,k),far:900}},
  labels:[{text:'We follow this mammoth piece',pos:()=>h.position.clone().add(V(0,7.5,0)),a:t=>seg(t,3,3.8)},{text:'50 letters = 17 millionths of a millimetre',plain:1,px:14,bottom:12,a:t=>seg(t,4.4,5.2)}]}}

const STEP=.17,T0=3;
export function reader(R){
 const s=new T.Scene();s.background=new T.Color('#050b10');s.fog=new T.Fog('#050b10',90,420);s.environment=R.env;s.environmentIntensity=.3;s.add(new T.HemisphereLight('#a9cfe4','#0a1218',.7));const l=new T.DirectionalLight('#dff1ff',1.4);l.position.set(20,40,30);s.add(l);
 const glass=new T.Mesh(new T.BoxGeometry(620,3,300),new T.MeshPhysicalMaterial({color:'#0e2431',roughness:.14,metalness:.2,clearcoat:1,envMapIntensity:1.4}));glass.position.y=-1.55;s.add(glass);
 const r=rand(77),near=[],n1=R.hi?230:170,n2=R.hi?3200:2200;for(let i=0;i<n1;i++){let x,z,g=0;do{x=(r()-.5)*96;z=-46+r()*48}while((Math.hypot(x,z)<5||(z>-3&&Math.abs(x)<7)||near.some(q=>Math.hypot(q.x-x,q.z-z)<3.4))&&g++<30);near.push(V(x,0,z))}
 const far=Array.from({length:n2},()=>{let x,z;do{x=(r()-.5)*600;z=(r()-.5)*280}while(Math.abs(x)<50&&z>-48&&z<60);return V(x,.6,z)});
 const all=[V(0,0,0),...near,...far],seqs=all.map((_,i)=>i?Array.from({length:hero.n},()=>'ACGT'[r()*4|0]):READ);
 const H=hero.n*.34,st=new T.InstancedMesh(new T.CylinderGeometry(.13,.13,H,6),new T.MeshStandardMaterial({color:'#2c4452',roughness:.6}),n1),m=new T.Matrix4();near.forEach((p,i)=>st.setMatrixAt(i,m.makeTranslation(p.x,H/2,p.z)));st.frustumCulled=false;s.add(st);
 const core=dots(all.length,i=>all[i],{size:1.7,opacity:1}),glow=dots(all.length,i=>all[i],{size:5.5,opacity:.2,blend:T.AdditiveBlending});glow.geometry.setAttribute('aCol',core.geometry.attributes.aCol);glow.geometry.setAttribute('position',core.geometry.attributes.position);s.add(glow,core);
 const front=dots(110,()=>V((r()-.5)*100,.6,4+r()*56),{size:9,opacity:0,blend:T.AdditiveBlending}),fc=front.geometry.attributes.aCol;for(let i=0;i<110;i++){const c=new T.Color(BASE['ACGT'[r()*4|0]]);fc.setXYZ(i,c.r,c.g,c.b)}s.add(front);for(const q of [glow,core,front])q.material.depthTest=false;
 const g=helixGeometry(hero.n,COL.mam,READDMG,{clean:1,rad:10}),hx=new T.Mesh(g,helixMaterial({transparent:true}));hx.renderOrder=5;hx.rotation.z=Math.PI/2;hx.position.y=H/2;hx.scale.set(1,.8,.8);s.add(hx);
 const pole=new T.Mesh(new T.CylinderGeometry(.16,.16,H,10),new T.MeshStandardMaterial({color:'#e8963a',roughness:.4,transparent:true}));pole.renderOrder=4;pole.position.set(0,H/2,0);s.add(pole);
 const bar=new T.Mesh(new T.PlaneGeometry(26,300),new T.MeshBasicMaterial({color:'#7fd4ff',transparent:true,opacity:.0,blending:T.AdditiveBlending,depthWrite:false}));bar.rotation.x=-Math.PI/2;bar.position.y=.2;s.add(bar);
 const beam=new T.PointLight('#ffffff',0,40,1.5);s.add(beam);
 const C=Object.fromEntries(Object.entries(BASE).map(([k,v])=>[k,new T.Color(v)]));let last=-9;const ca=core.geometry.attributes.aCol,pa=core.geometry.attributes.position;
 return{scene:s,update(t){const q=(t-T0)/STEP,i=clamp(Math.floor(q),-1,hero.n-1),run=q>0&&q<hero.n,f=q-Math.floor(q);
   if(i!=last){last=i;const j=Math.max(0,i);for(let k=0;k<all.length;k++){const c=C[seqs[k][j]];ca.setXYZ(k,c.r,c.g,c.b);if(k<=n1)pa.setY(k,.4+(i+1)*.34)}ca.needsUpdate=pa.needsUpdate=true}
   const fl=run?.65+.35*Math.sin(f*Math.PI):.62;core.material.uniforms.uO.value=fl;const wide=1-seg(t,.6,3.2);glow.material.uniforms.uO.value=lerp(.2,.55,wide)*fl;core.material.uniforms.uS.value=lerp(1.7,3,wide);glow.material.uniforms.uS.value=lerp(5.5,9,wide);front.material.uniforms.uO.value=.75*fl*wide;front.visible=wide>0;
   g.setDrawRange(0,i<0?0:g.userData.per[i]);const b=clamp(t/2.6);bar.position.x=lerp(-300,300,b);bar.material.opacity=.3*Math.sin(b*Math.PI);
   beam.position.set(0,2+(i+1)*.34,4);beam.color.set(i>=0?BASE[READ[i]]:'#fff');beam.intensity=run?45*fl:14},
  cam(t){const k=seg(t,.6,3.2),e=seg(t,T0+hero.n*STEP,T0+hero.n*STEP+2);return{t:[0,lerp(0,lerp(clamp((t-T0)/STEP,0,hero.n)*.34-1.2,7,e),k),0],d:[.25+Math.sin(t*.15)*.16,lerp(.75,lerp(.34,.26,e),k),1],w:lerp(260,lerp(17,20,e),k),h:lerp(150,lerp(17,27,e),k),far:1500}},
  read(t){const i=clamp(Math.floor((t-T0)/STEP),-1,hero.n-1);return{i,done:t>T0+hero.n*STEP}}}}
export const READ_END=T0+STEP*hero.n+2.2;

/* ---------- Letters as solid tiles ---------- */
let kit;function tiles(){if(kit)return kit;const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#fff';x.font='700 128px system-ui,"Segoe UI",Roboto,sans-serif';x.textAlign='center';x.textBaseline='middle';[...'ACGT'].forEach((b,i)=>x.fillText(b,64+128*i,86));
 const map=new T.CanvasTexture(c);map.anisotropy=8;const ink={value:0};const mat=new T.MeshPhysicalMaterial({roughness:.36,clearcoat:.35,clearcoatRoughness:.3});mat.onBeforeCompile=q=>{q.uniforms.uMap={value:map};q.uniforms.uInk=ink;q.vertexShader='attribute float aG;varying float vG;varying vec3 vQ;varying float vF;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;vQ=position;vF=normal.z;');
  q.fragmentShader='uniform sampler2D uMap;uniform float uInk;varying float vG;varying vec3 vQ;varying float vF;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vF>.8&&vG>-.5){float w=step(7.5,vG),k=vG-8.*w;vec2 u=vec2(vQ.x/.92+.5,vQ.y/1.5+.5);float a=texture2D(uMap,vec2((k+u.x)/4.,u.y)).a;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.02,.0),vec3(1.),w),a*uInk);}')};
 return kit={mat,ink,geo:new RoundedBoxGeometry(.94,1.5,.8,2,.13)}}
const inkPatch=v=>{tiles().ink.value=v};
function row(seq,color,o={}){ // a row of tiles centred on its middle; o.bad lists damaged letters, o.diff the real differences
 const k=tiles(),n=seq.length,g=new T.Group(),G=k.geo.clone(),a=new Float32Array(n),im=new T.InstancedMesh(G,k.mat,n),m=new T.Matrix4(),c=new T.Color(color),q=new T.Color();const bad=new Set(o.bad||[]),df=new Set(o.diff||[]);
 for(let i=0;i<n;i++){const w=bad.has(i)||df.has(i),e=o.ragged&&(i==0||i==n-1),sy=seq[i]==null?0:1;a[i]=seq[i]==null?-1:'ACGT'.indexOf(seq[i])+(w?8:0);m.makeScale(sy,sy*(e?.72:1),sy);m.setPosition(i-(n-1)/2,e?(i?-.2:.2):0,0);im.setMatrixAt(i,m);q.copy(bad.has(i)?new T.Color(COL.dmg):df.has(i)?new T.Color(COL.diff):c);if(!w)q.offsetHSL(0,0,((i*7919)%13/13-.5)*.035);im.setColorAt(i,q)}
 G.setAttribute('aG',new T.InstancedBufferAttribute(a,1));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);g.im=im;g.big=[];
 for(const i of [...bad,...df]){const b=new T.Mesh(new T.BoxGeometry(1,1.62,.94),new T.MeshStandardMaterial({color:bad.has(i)?COL.dmg:COL.diff,roughness:.4,emissive:bad.has(i)?COL.dmg:COL.diff,emissiveIntensity:.25}));b.position.x=i-(n-1)/2;g.add(b);g.big.push(b)}
 if(o.flip){const t=new T.Mesh(new T.TorusGeometry(1,.34,10,24),new T.MeshBasicMaterial({color:'#fff'}));t.position.z=.6;g.add(t);g.ring=t}
 if(o.hero){const b=new T.Mesh(new T.BoxGeometry(n+1,1.95,.3),new T.MeshBasicMaterial({color:'#fff'}));b.position.z=-.35;g.add(b);g.plate=b}
 g.px=(ppl,ky)=>{const w=Math.max(1,3.4/ppl);for(const b of g.big){b.visible=ppl<9;b.scale.x=w}if(g.ring){g.ring.visible=ppl<9;const z=3.6/ppl;g.ring.scale.set(z,z/ky,z/ky)}if(g.plate){g.plate.scale.set(1+2.4/ppl/n,1,1)}};return g}
const pieceRow=p=>p.kind=='mam'?row(p.seq,COL.mam,{bad:p.dmg,flip:p.flip,hero:p.hero,ragged:1,diff:DIFF.map(d=>d-p.s).filter(i=>i>=0&&i<p.n&&!p.dmg.includes(i))}):row(Array.from({length:p.n},(_,i)=>'ACGT'[(i*i*7+i*3+p.n)%11%4]),COL[p.kind],{bad:p.dmg,flip:p.flip,ragged:1});
function table(R,ext){const s=new T.Scene();s.background=new T.Color('#0b1a22');s.add(backdrop('#16323f','#12262f','#071218',4000));s.environment=R.env;s.environmentIntensity=.55;s.add(new T.HemisphereLight('#dff2ff','#1b2a33',.6));const l=new T.DirectionalLight('#fff3e0',1.7);l.position.set(-120,260,300);s.add(l);return s}
const kyOf=c=>clamp(9/(1.5*c.W/330),1.6,8);

const queue=(()=>{const r=rand(5),a=D.pieces.filter(p=>p!==hero).concat(D.others.slice(1));for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}const q=[{p:hero,t0:.6,d:4.6},{p:D.others[0],t0:5.4,d:3.8}];a.forEach((p,i)=>q.push({p,t0:9.4+i*.12,d:1.9}));q.forEach(o=>{o.r=r();o.r2=r();o.r3=r()});return q})();
export const MATCH_END=9.4+queue.length*.12+2.2;
export function match(R){
 const s=table(R),ref=row(D.ele,COL.ele);s.add(ref);for(const o of queue){o.g=pieceRow(o.p);s.add(o.g)}
 const tray=new T.Mesh(new T.BoxGeometry(336,3,46),new T.MeshPhysicalMaterial({color:'#17323d',roughness:.3,clearcoat:.6}));s.add(tray);
 let hh=300;return{scene:s,update(t,c){inkPatch(0);hh=330/c.aspect;const ky=kyOf(c),ppl=c.W/330,X=i=>i-L/2,refY=-.1*hh,land=refY+1.75*ky,floor=-.46*hh;ref.scale.set(1,ky,ky);ref.position.set(0,refY,0);tray.position.set(0,floor-1.5,0);
   for(const o of queue){const {p,g}=o,k=clamp((t-o.t0)/o.d);g.visible=k>0;if(!k)continue;g.px(ppl,ky);const slow=o.d>3,big=lerp(slow?1.35:1.1,1,seg(k,.8,1));g.scale.set(1,ky*big,ky*big);const drop=seg(k,0,.18),lim=160-p.n/2,sx=clamp((o.r-.5)*320,-lim,lim),hov=slow?.2*hh:lerp(.08,.36,o.r2)*hh,z0=slow?18:lerp(-40,30,o.r3);
    if(p.kind=='mam'){const tx=X(p.s)+p.n/2,scan=clamp((k-.18)/.5),fit=seg(k,.8,1),sw=lerp(sx,tx,ease(scan))+Math.sin(scan*TAU*1.5)*52*(1-scan),x=lerp(clamp(sw,-lim,lim),tx,fit);g.position.set(x,lerp(lerp(.6*hh,hov,drop),land,fit),z0*(1-fit)+(fit==1?o.r3*2:0));
     const turn=p.flip?1-seg(k,.55,.78):0;g.rotation.set(Math.sin(k*9+o.r*6)*.35*(1-fit),Math.sin(k*7)*.22*(1-fit),turn*Math.PI+Math.sin(k*8+o.r2*6)*.1*(1-fit))}
    else{const scan=clamp((k-.18)/.42),no=clamp((k-.6)/.12),f=clamp((k-.72)/.28),x=clamp(sx+Math.sin(scan*TAU*1.25)*64*(1-scan)+Math.sin(no*30)*4*(1-no),-lim,lim),rest=floor+ky*(.8+o.r2*(slow?.2:Math.max(1,.2*hh/ky-1.5))),b=f>.72?Math.sin((f-.72)/.28*Math.PI)*.035*hh:0,ff=clamp(f/.72);
     g.position.set(x,lerp(lerp(.6*hh,hov,drop),rest,ff*ff)+b,lerp(z0,(o.r3-.5)*30,f));g.rotation.set(Math.sin(k*9+o.r*6)*.35*(1-f)+f*TAU*(o.r>.5?1:-1),Math.sin(k*7)*.22*(1-f)+f*(o.r3-.5)*.35,Math.sin(k*8+o.r2*6)*.1*(1-f)+f*Math.sin(o.r2*97)*.13)}}},
  cam(t){return{t:[0,0,0],d:[Math.sin(t*.13)*.13,.14,1],w:334,h:10,far:6000}},
  pill(t){if(t<2.6)return'';if(t<4.4)return'It is flipped, so the computer turns it round';if(t<5.6)return t>4.8?'It fits: mammoth':'';if(t<7.6)return'';if(t<9.4)return'It fits nowhere: not mammoth';const d=o=>t>=o.t0+o.d,a=queue.filter(o=>o.p.kind=='mam'&&d(o)).length,b=queue.filter(o=>o.p.kind!='mam'&&d(o)).length;return`${a} pieces fit, ${b} do not`},
  labels:[{text:'Elephant genome',plain:1,pos:c=>V(0,-.1*hh-1.9*kyOf(c),0),dy:14,a:()=>1}]}}

const RH=1.95,TOP=D.rows*RH+1.2;
function stack(R){const s=table(R),ref=row(D.ele,COL.ele),A=D.pieces.map(p=>{const g=pieceRow(p);s.add(g);return{p,g}}),res=row(D.call,COL.mam,{diff:DIFF.filter(d=>D.call[d])});s.add(ref,res);
 const X=i=>i-L/2+.5;return{s,ref,A,res,X,place(fan,z,ky,ppl,fade=1){inkPatch(clamp((ppl-8)/5));ref.scale.set(1,ky,ky);for(const {p,g} of A){g.visible=fade>0;g.position.set(X(p.s)+(p.n-1)/2,lerp(1.75,1.9+p.row*RH,fan)*ky,(1-fade)*-60);g.scale.set(1,ky*Math.max(.001,fade),ky*Math.max(.001,fade));g.px(ppl,ky)}res.scale.set(1,ky,ky);res.position.set(0,-3.6*ky,0);res.px(ppl,ky)}}}
const over=(c)=>Math.min(kyOf(c),.7*330/c.aspect/(TOP+8));
const view=(z,c)=>{const ky=lerp(over(c),1,z),w0=334,h1=TOP+9.5,w1=Math.max(19,h1*c.aspect);const w=w0*Math.pow(w1/w0,z),f=(1/w-1/w0)/(1/w1-1/w0),foc=DIFF[1]-L/2+.5,mid=(TOP-5.5)/2;return{ky,w,w1,ppl:c.W/w,x:lerp(foc,0,(w-w1)/(w0-w1)),y:mid*ky}};
export const VOTE0=6;
export function vote(R){const S=stack(R),{s,res,X}=S;const gate=new T.Group(),gm=new T.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:.7});const gh=TOP+6.6;for(const x of [-.58,.58]){const b=new T.Mesh(new T.BoxGeometry(.09,gh,.5),gm);b.position.x=x;gate.add(b)}for(const y of [-1,1]){const b=new T.Mesh(new T.BoxGeometry(1.25,.09,.5),gm);b.position.y=y*gh/2;gate.add(b)}gate.position.y=TOP/2-2.6;s.add(gate);
 const m=new T.Matrix4(),pos=new T.Matrix4();let v;return{scene:s,update(t,c){const fan=seg(t,.4,2.3),z=seg(t,2.8,5.4);v=view(z,c);S.place(fan,z,v.ky,v.ppl);
   const half=v.w1/2,first=Math.ceil(DIFF[1]-half),last=Math.min(L-1,Math.floor(DIFF[1]+half)),n=last-first+1,step=Math.min(.42,10/n),q=(t-VOTE0)/step,cur=first+Math.floor(q),on=z==1&&q>0&&cur<=last;gate.visible=on;if(on)gate.position.x=X(cur);
   res.visible=z==1&&q>0;for(const b of res.big)b.visible=false;if(res.visible){for(let i=0;i<L;i++){const k=i<first?1:clamp((q-(i-first))*.55);const e=D.call[i]?ease(k):0,dy=(1-e)*4.6;pos.makeScale(e||1e-4,e||1e-4,e||1e-4);pos.setPosition(i-(L-1)/2,dy,Math.sin(e*Math.PI)*1.6);res.im.setMatrixAt(i,pos)}res.im.instanceMatrix.needsUpdate=true}},
  cam(t,c){const z=seg(t,2.8,5.4),q=view(z,c);return{t:[q.x,q.y,0],d:[Math.sin(t*.17)*.13,.05+.06*(1-z),1],w:q.w,h:(TOP+8)*q.ky,far:6000}},
  labels:[{text:'Elephant',px:12,pos:c=>V(0,0,0),dy:c=>v?Math.min(30,v.ppl*v.ky*1.7+8):20,a:t=>seg(t,.5,1)*(1-seg(t,VOTE0-.4,VOTE0))+0},{text:'Elephant',px:12,pos:()=>V(0,-1.75,0),a:t=>seg(t,VOTE0,VOTE0+.4),plain:1},{text:'Mammoth, most common letter',px:12,pos:()=>V(0,-5.4,0),a:t=>seg(t,VOTE0,VOTE0+.4),plain:1}]}}

export function genome(R){const S=stack(R),{s,ref,res,X}=S;const gaps=HOLES.map(()=>null);
 // empty frames where nothing survived
 const fr=[];for(let i=0;i<L;){if(D.call[i]){i++;continue}let j=i;while(j<L&&!D.call[j])j++;const e=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(j-i-.6,1.5,.8)),new T.LineBasicMaterial({color:'#cfe3ec'}));e.position.x=(X(i)+X(j-1))/2;fr.push({e,n:j-i,x:e.position.x});s.add(e);i=j}
 const st=new T.Group();s.add(st);const grown={value:-1},sm=new T.MeshStandardMaterial({color:'#e3d3b2',roughness:.55,aoMap:R.skel.aoMap,normalMap:R.skel.normalMap});
 // where the fur has grown, only the tusks of the skeleton stay visible
 sm.onBeforeCompile=q=>{q.uniforms.uG=grown;q.vertexShader='varying vec3 vW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');q.fragmentShader='uniform float uG;varying vec3 vW;\n'+q.fragmentShader.replace('#include <color_fragment>','if(vW.y<uG-.12&&vW.x<1.5)discard;\n#include <color_fragment>')};
 const sk=new T.Mesh(R.skeletonGeo,sm);const live=livingMammoth(R.hi);st.add(sk,live.group);
 const disc=new T.Mesh(new T.CylinderGeometry(2.75,2.85,.1,80),new T.MeshPhysicalMaterial({color:'#6f8691',roughness:.5,clearcoat:.4}));disc.position.set(.2,-.07,0);const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),gr=x.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'rgba(10,18,24,.75)');gr.addColorStop(1,'rgba(10,18,24,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);const sh=new T.Mesh(new T.PlaneGeometry(5,3),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(-.35,.005,0);st.add(disc,sh);
 const lay=c=>{const hh=330/c.aspect,ky=over(c),s=Math.min((hh*.96-11*ky)/4.7,300/6.2),y0=.66*s+3*ky,top=y0+3.95*s,bot=-8*ky;return{ky,s,y0,mid:(top+bot)/2,h:(top-bot)*1.03}};
 return{scene:s,update(t,c){const z=1-seg(t,.4,3),f=1-seg(t,3,4.4),v=view(z,c),q=lay(c);S.place(1,z,v.ky,v.ppl,f);ref.position.y=0;for(const g of fr){g.e.position.y=-3.6*v.ky;g.e.scale.set(1,v.ky,v.ky)}
   const a=seg(t,4,5.6);st.visible=a>0;st.scale.setScalar(q.s*Math.max(.001,a));st.position.set(-.2*q.s,q.y0,0);st.rotation.y=lerp(1.2,-.55,seg(t,4,8))+Math.sin(Math.max(0,t-7.5)*.25)*.35;const y=lerp(-.1,4.3,clamp((t-6.4)/4.2));live.sweep(y,t);grown.value=y},
  cam(t,c){const z=1-seg(t,.4,3),k=seg(t,3,4.6),v=view(z,c),q=lay(c);return{t:[v.x,lerp(v.y,q.mid,k),0],d:[Math.sin(t*.17)*.05,.08,1],w:v.w,h:lerp((TOP+8)*v.ky,q.h,k),far:9000}},
  labels:[{text:'Elephant',plain:1,px:12,pos:c=>V(0,1.05*over(c),0),dy:-11,a:t=>seg(t,4,5)},{text:'Mammoth',plain:1,px:12,pos:c=>V(0,-4.7*over(c),0),dy:13,a:t=>seg(t,4,5)},...HOLES.map(h=>({text:'Gap',plain:1,pos:c=>V(X((h[0]+h[1])/2),-4.7*over(c),0),dy:13,a:t=>seg(t,4,5)}))]}}
