// Steps 1 to 5: the dig, the tooth, its inside, the drilling and the dissolving.
import * as T from 'three';
import {V,TAU,clamp,lerp,ease,seg,smooth,noise,fbm,rand,COL,helixGeometry,helixMaterial,dots,backdrop,sun} from './util.js';
import {D,hero} from './data.js';
const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o});
const mesh=(g,m,p=[0,0,0],o={})=>{const x=new T.Mesh(g,m);x.position.set(...p);x.castShadow=o.cast??true;x.receiveShadow=true;return x};

export function dig(R){
 const s=new T.Scene();s.fog=new T.FogExp2('#b9c9d6',.022);s.add(backdrop('#5f86ab','#d9dfe2','#c9d3da',150));s.environment=R.env;s.environmentIntensity=.45;
 s.add(new T.HemisphereLight('#cfe2f5','#7a6a5c',.9));sun(s,'#ffdcb0',3.6,[7,6.5,5],6.5);
 const n=R.hi?210:170,geo=new T.PlaneGeometry(1,1,n,n),p=geo.attributes.position,c=new Float32Array(p.count*3),base=new Float32Array(p.count),dep=new Float32Array(p.count),sp=new Float32Array(p.count);
 const map=q=>5.6*q+44*Math.pow(q,5);
 for(let i=0;i<p.count;i++){const x=map(p.getX(i)*2),z=map(-p.getY(i)*2),w=fbm(x*.7,z*.7,2)*.22,d=Math.hypot(x/3.75,z/2.75)+w;
  base[i]=fbm(x*.16,z*.16,7,4)*1.1*smooth(3.5,14,Math.hypot(x,z))+fbm(x*.9,z*.9,1)*.12+smooth(14,45,Math.hypot(x,z))*(1.6+3*fbm(x*.05,z*.05,3));
  dep[i]=1.62*(1-smooth(.84,1.12,d))+(1-smooth(.95,1.1,d))*(fbm(x*2.2,z*2.2,4)*.16+fbm(x*7,z*7,9)*.05);
  sp[i]=.95*Math.exp(-((x+4.4)**2/1.1+(z+2.7)**2/.8))*(1+fbm(x*3,z*3,5)*.6);
  p.setXYZ(i,x,base[i],z);geo.attributes.uv.setXY(i,x*.55,z*.55)}
 geo.setAttribute('color',new T.BufferAttribute(c,3));
 const snow=new T.Color('#e9eef2'),soil=new T.Color('#4b382b'),dark=new T.Color('#2b201a'),grass=new T.Color('#8b7a58'),col=new T.Color();let lastU=-1;
 const ground=mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,bumpMap:R.noise,bumpScale:3,roughnessMap:R.noise}),[0,0,0],{cast:false});s.add(ground);
 // Only the part of the grid that is dug or heaped changes while digging; everything per vertex is worked out once.
 const m1=n+1,act=[],tone=new Float32Array(p.count*3),bare=new Float32Array(p.count*3),lag=new Float32Array(p.count),nr=geo.attributes.normal;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),g=smooth(.12,.34,fbm(x*.55,z*.55,11));col.copy(snow).lerp(grass,g*.75);bare.set([col.r,col.g,col.b],i*3);c.set([col.r,col.g,col.b],i*3);col.copy(soil).lerp(dark,clamp(dep[i]*.5+fbm(x*3,z*3,2)*.9));tone.set([col.r,col.g,col.b],i*3);lag[i]=.5*(.5+noise(x*.8,z*.8,8)*.5);const X=i%m1,Z=i/m1|0;if((dep[i]>1e-4||sp[i]>1e-3)&&X&&Z&&X<n&&Z<n)act.push(i)}
 geo.computeVertexNormals();const ya=p.array,na=nr.array;
 const digTo=u=>{if(Math.abs(u-lastU)<.002)return;lastU=u;
  for(const i of act){const k=smooth(0,1,u*1.5-lag[i]);ya[i*3+1]=base[i]-dep[i]*k+sp[i]*u;const e=smooth(.04,.16,dep[i]*k+sp[i]*u*.8);for(let j=0;j<3;j++)c[i*3+j]=lerp(bare[i*3+j],tone[i*3+j],e)}
  for(const i of act){const dx=(ya[i*3+4]-ya[i*3-2])/(ya[i*3+3]-ya[i*3-3]),q=(i+m1)*3,o=(i-m1)*3,dz=(ya[q+1]-ya[o+1])/(ya[q+2]-ya[o+2]),l=1/Math.hypot(dx,1,dz);na[i*3]=-dx*l;na[i*3+1]=l;na[i*3+2]=-dz*l}
  p.needsUpdate=nr.needsUpdate=geo.attributes.color.needsUpdate=true};
 // the scanned skeleton, lying on its side
 const g=R.skeletonGeo.clone(),gp=g.attributes.position,gc=new Float32Array(gp.count*3),b1=new T.Color('#c9ab7c'),b2=new T.Color('#6e4c30');
 for(let i=0;i<gp.count;i++){const x=gp.getX(i),y=gp.getY(i),z=gp.getZ(i);col.copy(b1).lerp(b2,clamp(.42+fbm(x*2.4,y*2.4,z*2.4)*1.5));gc.set([col.r,col.g,col.b],i*3)}g.setAttribute('color',new T.BufferAttribute(gc,3));
 const sk=new T.Group(),bone=mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,aoMap:R.skel.aoMap,normalMap:R.skel.normalMap,aoMapIntensity:1}));bone.position.set(-.2,-1.75,0);sk.add(bone);sk.rotation.set(-Math.PI/2*.96,0,0);sk.position.set(0,-1.42,.1);s.add(sk);sk.updateMatrixWorld(true);
 const r=rand(4),st=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),std('#6a5a4d',{flatShading:true}),220),mt=new T.Matrix4();st.castShadow=st.receiveShadow=true;
 for(let i=0;i<220;i++){const a=r()*TAU,k=i<150?.78+r()*.5:1.3+r()*2.5,x=Math.cos(a)*3.75*k,z=Math.sin(a)*2.75*k,q=.02+r()*r()*.12;const d=Math.hypot(x/3.75,z/2.75)+fbm(x*.7,z*.7,2)*.22;const y=fbm(x*.9,z*.9,1)*.12+fbm(x*.16,z*.16,7,4)*1.1*smooth(3.5,14,Math.hypot(x,z))-1.62*(1-smooth(.84,1.12,d));mt.compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(r()*6,r()*6,r()*6)),V(q,q*.7,q*1.2));st.setMatrixAt(i,mt)}s.add(st);
 // a two-metre ranging rod for scale, and a shovel in the spoil heap
 const rod=new T.Group();for(let i=0;i<8;i++)rod.add(mesh(new T.CylinderGeometry(.022,.022,.25,12),std(i%2?'#f2f2f0':'#c4261d',{roughness:.4}),[i*.25-.875,0,0]));rod.children.forEach(m=>m.rotation.z=Math.PI/2);rod.position.set(1.4,.13,3.35);rod.rotation.y=.06;s.add(rod);
 const sh=new T.Group();sh.add(mesh(new T.CylinderGeometry(.018,.02,1.15,10),std('#9a7449'),[0,.75,0]),mesh(new T.CylinderGeometry(.016,.016,.16,8),std('#7d5a35'),[0,1.34,0]),mesh(new T.BoxGeometry(.2,.3,.012),std('#7f8a90',{metalness:.8,roughness:.4}),[0,.1,0]));sh.children[1].rotation.z=Math.PI/2;sh.position.set(-4.1,.62,-2.3);sh.rotation.set(.25,.5,.18);s.add(sh);
 const fl=dots(900,()=>V(r()*14,r()*6,r()*14),{size:.035,opacity:.9});fl.material.uniforms.uB.value.set(14,6,14);fl.material.uniforms.uMin.value.set(-7,-1.6,-4);s.add(fl);
 const dust=dots(260,()=>{const a=r()*TAU,k=Math.sqrt(r());return V(Math.cos(a)*3.4*k,-.2+r()*.9,Math.sin(a)*2.5*k)},{color:'#8a705a',size:.3,opacity:0});s.add(dust);
 // the tooth used in step 2
 const tooth=mesh(R.molarGeo,R.molarMat);tooth.scale.setScalar(.01);const jaw=bone.localToWorld(V(1.2,2.3,.16));s.add(tooth);
 const lampy=new T.PointLight('#fff1dc',0,4,1.5);s.add(lampy);
 const common=t=>{fl.material.uniforms.uV.value.set(Math.sin(t*.4)*.4+t*.12,-t*.42,t*.05)};
 return{s,one:{scene:s,update(t){common(t);tooth.visible=false;lampy.intensity=0;const u=seg(t,1,5.2);digTo(u);dust.material.uniforms.uO.value=.35*Math.sin(clamp((t-1)/4.4)*Math.PI);dust.material.uniforms.uV.value.set(-t*.12,t*.1,0)},
   cam(t){const k=seg(t,0,6.5),a=-.32+.5*k+Math.sin(t*.12)*.06;return{t:[lerp(-.2,.15,k),lerp(.9,-1,k),.1],d:[Math.sin(a),lerp(.13,.95,k),Math.cos(a)],w:lerp(8.5,6.1,k),h:lerp(5,4.4,k),far:300}}},
  two:{scene:s,update(t){common(t+8);digTo(1);dust.material.uniforms.uO.value=0;const k=seg(t,1.6,4.6);tooth.visible=t>1.2;const e=V(jaw.x,jaw.y+1.75,jaw.z+.75);tooth.position.copy(jaw).lerp(e,k);tooth.position.y+=Math.sin(t*1.3)*.006*k;tooth.rotation.set(lerp(-1.5,.42,k),lerp(-.4,.32+Math.sin(t*.35)*.55,k),lerp(.3,.05,k));lampy.position.set(e.x+.5,e.y+.5,e.z+1);lampy.intensity=2*k},
   cam(t){const a=seg(t,0,1.9),k=seg(t,1.7,4.6),e=[jaw.x,jaw.y+1.75,jaw.z+.75],m=[lerp(.15,jaw.x,a),lerp(-1,jaw.y+.15,a),lerp(.1,jaw.z,a)];return{t:m.map((v,i)=>lerp(v,e[i],k)),d:[lerp(.18,.12,k),lerp(.95,.42,k),1],w:lerp(lerp(6.1,2.5,a),.4,k),h:lerp(lerp(4.4,1.9,a),.32,k),far:900}}}}}

let toothScene;
export function cells(R){return toothScene||(toothScene=buildCells(R))}
function buildCells(R){ // a cut face of the root, imagined at microscopic size, from living cell to what is left
 const s=new T.Scene();s.background=new T.Color('#150f0c');s.fog=new T.Fog('#150f0c',45,95);s.environment=R.env;s.environmentIntensity=.35;
 s.add(new T.HemisphereLight('#ffe9cf','#3a2a22',.7));sun(s,'#ffe2ba',3,[-9,11,15],17);const cy=new T.PointLight('#ffc98f',38,14,1.6);cy.position.set(-3.6,1.4,2.5);s.add(cy);const cb=new T.PointLight('#7de8dc',12,9,1.7);cb.position.set(6.4,-1,2);s.add(cb);
 const crackX=y=>6.2+Math.sin(y*.45)*.8+fbm(y*.9,3,1)*1.2, C=[-3.6,1.2], arms=Array.from({length:9},(_,i)=>i/9*TAU+.25);
 const H=(x,y)=>{let z=fbm(x*.45,y*.3,1)*.9+fbm(x*1.6,y*1.1,5)*.28;const wob=fbm(x*.6,y*.6,9)*.18,q=Math.hypot((x-C[0])/4.3,(y-C[1])/2.9)+wob;z-=3.5*Math.sqrt(Math.max(0,1-q*q))+.35*smooth(1.15,.98,q);
  const dx=x-C[0],dy=y-C[1],rr=Math.hypot(dx/1.35,dy),an=Math.atan2(dy,dx/1.35);for(const a of arms){let e=Math.abs(Math.atan2(Math.sin(an-a-fbm(rr*.7,a,2)*.35),Math.cos(an-a-fbm(rr*.7,a,2)*.35)))*rr;if(rr>2.3&&rr<7.5)z-=.75*smooth(.34,.05,e)*smooth(7.5,4,rr)}
  const w=.95+fbm(y*.8,8,3)*.7;z-=3.4*smooth(w*1.25,w*.35,Math.abs(x-crackX(y)));return z};
 const n=R.hi?260:190,geo=new T.PlaneGeometry(56,30,Math.round(n*1.6),n),p=geo.attributes.position,c=new Float32Array(p.count*3),k1=new T.Color('#d8bc8d'),k2=new T.Color('#8a6237'),k3=new T.Color('#3b2618'),q=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=H(x,y);p.setZ(i,z);const stripe=.5+.5*Math.sin(x*5+fbm(x*.5,y*.5,2)*7);q.copy(k1).lerp(k2,clamp(.25+stripe*.22+fbm(x*1.3,y*1.3,6)*.8)).lerp(k3,smooth(-.5,-2.6,z)*.92);c.set([q.r,q.g,q.b],i*3);geo.attributes.uv.setXY(i,x*.25,y*.25)}
 geo.setAttribute('color',new T.BufferAttribute(c,3));geo.computeVertexNormals();s.add(mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.75,bumpMap:R.noise,bumpScale:4})));
 const nor=(x,y)=>V(H(x-.12,y)-H(x+.12,y),H(x,y-.12)-H(x,y+.12),.24).normalize(),r=rand(15);
 // mineral crystals: thin plates
 const pl=new T.InstancedMesh(new T.BoxGeometry(.34,.17,.05),new T.MeshPhysicalMaterial({color:'#c9a873',roughness:.45,clearcoat:.3}),R.hi?6800:4400),m=new T.Matrix4(),o=new T.Object3D();pl.castShadow=pl.receiveShadow=true;
 for(let i=0;i<pl.count;i++){const x=(r()-.5)*52,y=(r()-.5)*27,N=nor(x,y);o.position.set(x,y,H(x,y)+.03);o.lookAt(o.position.clone().add(N).add(V((r()-.5)*.9,(r()-.5)*.9,0)));o.rotateZ(r()*TAU);o.scale.setScalar((.5+r()*.9)*(Math.hypot((x-C[0])/4.3,(y-C[1])/2.9)<1.05?.55:1));o.updateMatrix();pl.setMatrixAt(i,o.matrix)}s.add(pl);
 const hm=helixMaterial(),lay=(kind,x,y,nn,dmg,sc=.2,up=.3)=>{const h=mesh(helixGeometry(nn,COL[kind],dmg,{rad:5,tr:.3}),hm),N=nor(x,y),a=r()*TAU,t=V(Math.cos(a),Math.sin(a),0);t.addScaledVector(N,-t.dot(N)).normalize();h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(t,N.clone().cross(t),N));h.scale.setScalar(sc);h.position.set(x,y,H(x,y)).addScaledVector(N,up);s.add(h);return h};
 const bac=[],BY=[-6.6,-1.4,4.2]; // where three of the bacteria burst; their DNA stays next to them
 // bacteria, still whole, each with its own membrane and a looped chromosome
 const bug=[],bm=new T.MeshPhysicalMaterial({color:'#3fd6c4',roughness:.25,transparent:true,opacity:.42,clearcoat:1,side:T.DoubleSide,depthWrite:false}),cap=new T.CapsuleGeometry(.46,1.05,8,20),knot=new T.TorusKnotGeometry(.24,.035,90,6,3,7),km=std(COL.bac,{roughness:.4,emissive:'#0d5b52'});
 for(let k=0;k<11;k++){const y=-10.5+k*2+(r()-.5)*.7,x=crackX(y)+(r()-.5)*.7,b=new T.Group();b.add(mesh(cap,bm),mesh(knot,km));b.children[1].scale.set(1,2,1);b.position.set(x,y,H(x,y)+1.5+r()*.5);b.rotation.set(r()*.7,r()*.6,(r()-.5)*1.7);b.userData={x,ph:r()*TAU,rz:b.rotation.z};s.add(b);bug.push(b)}
 for(let k=0;k<9;k++){const y=BY[k%3]+(Math.floor(k/3)-1)*.75,x=crackX(y)+(r()-.5)*.9;bac.push(lay(k%4==3?'oth':'bac',x,y,Math.min(80,D.others[k].n),D.others[k].dmg,.17,.4))}
 // scraps of the old cell membrane
 const scrap=[];for(const [x,y,w,h,a] of [[-5.7,2.3,2.1,1.3,.4],[-1.5,.2,1.7,1.1,2.1]]){const g=new T.PlaneGeometry(w,h,26,18),u=g.attributes.position,al=new Float32Array(u.count);const cc=new Float32Array(u.count*4);for(let j=0;j<u.count;j++){const X=u.getX(j),Y=u.getY(j);u.setZ(j,Math.sin(X*1.8)*.35+fbm(X*1.5,Y*1.5,a*3)*.5);const e=Math.hypot(X/w*2,Y/h*2)+fbm(X*3,Y*3,a*7)*.9;cc.set([1,.62,.55,smooth(1,.72,e)*.72],j*4)}g.setAttribute('color',new T.BufferAttribute(cc,4));g.computeVertexNormals();
  const e=mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,roughness:.35,clearcoat:.5,depthWrite:false}),[x,y,H(x,y)+.75],{cast:false});e.rotation.set(-.3,.35,a);s.add(e);scrap.push(e)}
 const dustp=dots(180,()=>V((r()-.5)*26,(r()-.5)*24,r()*8),{color:'#ffdca8',size:.09,opacity:.35});s.add(dustp);

 // the living cell: membrane, nucleus with one long DNA thread, and mitochondria with their own small DNA rings
 const melt=(m,f,rim=0)=>{const u={value:0};m.onBeforeCompile=q=>{q.uniforms.uK=u;q.uniforms.uF={value:f};q.vertexShader='varying vec3 vQ;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
  q.fragmentShader='uniform float uK,uF;varying vec3 vQ;float hh(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+q.fragmentShader.replace('#include <color_fragment>','if(uK>0.&&nn(vQ*uF)*.9+.05<uK)discard;\n#include <color_fragment>').replace('#include <opaque_fragment>','diffuseColor.a=min(1.,diffuseColor.a+'+rim.toFixed(2)+'*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.));\n#include <opaque_fragment>')};return u};
 const cell=new T.Group();cell.position.set(C[0],C[1],-1.35);s.add(cell);const mem=new T.MeshPhysicalMaterial({color:'#f28d84',roughness:.3,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,clearcoat:.7}),uMem=melt(mem,1.5,.55);
 const cg=new T.IcosahedronGeometry(1,24),cp=cg.attributes.position;for(let j=0;j<cp.count;j++){const x=cp.getX(j),y=cp.getY(j),z=cp.getZ(j);let k=1+fbm(x*1.6,y*1.6,z*1.6)*.28;const an=Math.atan2(y*2.45,x*3.35/1.35);if(Math.abs(z)<.6)for(const a of arms)k+=.16*Math.exp(-Math.pow(Math.atan2(Math.sin(an-a),Math.cos(an-a))/.13,2))*(1-Math.abs(z)/.6);cp.setXYZ(j,x*3.3*k,y*2.25*k,z*1.55*k)}cg.computeVertexNormals();
 const skinM=mesh(cg,mem,[0,0,0],{cast:false});skinM.renderOrder=5;cell.add(skinM);for(const a of arms){const P=[];for(let j=0;j<=6;j++){const q=2.45+j*.75,x=Math.cos(a)*q*1.35,y=Math.sin(a)*q;P.push(V(x,y,H(C[0]+x,C[1]+y)+1.35+.3))}const e=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P),30,.13,8),mem,[0,0,0],{cast:false});e.renderOrder=5;cell.add(e)}
 const nucM=new T.MeshPhysicalMaterial({color:'#f6d9a6',roughness:.25,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false,clearcoat:.8}),uNuc=melt(nucM,2.6,.6),nc=V(.35,.1,.45),nuc=mesh(new T.SphereGeometry(1.28,48,32),nucM,nc.toArray(),{cast:false});nuc.renderOrder=4;cell.add(nuc);
 /* 56 chromosomes, each a thread with its own place in the nucleus. The thread is cut where it lies: small gaps open between
    pieces that keep their order. Then the whole tangle sags as one: every point follows the same smooth deformation. */
 const tr=rand(71),NC=56,seeds=[],RN=1.06;for(let k=0;k<NC;k++){let best=null,bd=-1;for(let q=0;q<60;q++){const v=V(tr()*2-1,tr()*2-1,tr()*2-1);if(v.length()>1)continue;v.multiplyScalar(.9);const d=Math.min(9,...seeds.map(u=>u.distanceTo(v)));if(d>bd){bd=d;best=v}}seeds.push(best)}
 const paths=seeds.map((c,k)=>{const P=[],n=Math.round(lerp(24,11,(k>>1)/27));let w=c.clone(),dir=V(tr()-.5,tr()-.5,tr()-.5).normalize();for(let j=0;j<n;j++){dir.add(V(tr()-.5,tr()-.5,tr()-.5).multiplyScalar(1.5)).addScaledVector(c.clone().sub(w),1.1).normalize();w=w.clone().addScaledVector(dir,.13);if(w.length()>RN)w.setLength(RN);P.push(w)}return P});
 let KF=0,fi=5;paths.forEach((P,k)=>P.forEach((v,j)=>{const g=v=>v.z-Math.hypot(v.x,v.y)*.4;if(j>4&&j<P.length-5&&g(v)>g(paths[KF][fi]))KF=k,fi=j}));
 const front=paths[KF][fi].clone().add(V(0,0,.07));for(let j=-4;j<=4;j++)paths[KF][fi+j].copy(front).add(V(j*.1,0,0)); // a straight stretch at the front, for the close-up
 // it is stretched, twisted (more at the top than at the bottom) and sheared, but always smoothly, so neighbours stay neighbours
 const slump=v=>{const a=.35*v.length()+.3*v.z,y0=v.x*Math.sin(a)+v.y*Math.cos(a),x=(v.x*Math.cos(a)-v.y*Math.sin(a))*1.55+.35*y0+.12*Math.sin(v.y*2.2),y=y0*1.3+.1*Math.sin(v.x*2.6);return V(x,y,H(C[0]+nc.x+x,C[1]+nc.y+y)+.13+(v.z+RN)*.17+1.35-nc.z)};
 // slow movement over thousands of years: parts of the tangle are dragged in different directions
 const drag=(v,k)=>V(v.x+k*(.24*Math.sin(v.y*1.7+.5)+.14*v.y),v.y+k*.18*Math.sin(v.x*1.9),v.z);
 const G={p:[],n:[],c:[],cen:[],end:[],q:[],i:[]},TR=.042,mcol=new T.Color(COL.mam);paths.forEach((P,k)=>{const cu=new T.CatmullRomCurve3(P),L=cu.getLength(),seg=Math.round(L*30),rs=9,g=new T.TubeGeometry(cu,seg,TR,rs),gp=g.attributes.position,gn=g.attributes.normal,o0=G.p.length/3,pr=k>>1,hue=new T.Color().setHSL([.02,.065,.105,.135,.045,.12,.085][pr%7],[.85,.75,.95][pr%3],[.5,.68,.42,.58][pr%4]);
  for(let a=0;a<=seg;a++){const c=cu.getPointAt(a/seg),e=slump(c);for(let b=0;b<=rs;b++){const m=a*(rs+1)+b;G.p.push(gp.getX(m),gp.getY(m),gp.getZ(m));G.n.push(gn.getX(m),gn.getY(m),gn.getZ(m));G.c.push(hue.r,hue.g,hue.b);G.cen.push(c.x,c.y,c.z);G.end.push(e.x,e.y,e.z);G.q.push(a/seg*L,k)}}for(const v of g.index.array)G.i.push(v+o0)});
 const tg=new T.BufferGeometry();for(const [k,a,n] of [['position','p',3],['normal','n',3],['aHue','c',3],['aCen','cen',3],['aEnd','end',3],['aQ','q',2]])tg.setAttribute(k,new T.Float32BufferAttribute(G[a],n));tg.setIndex(G.i);
 const tu={uO:{value:0},uC:{value:front},uCut:{value:0},uSag:{value:0},uGap:{value:.02},uLoss:{value:0},uDmg:{value:0},uHue:{value:0},uSet:{value:0},uOne:{value:0},uK1:{value:KF},uSh:{value:0}},open=tu.uO,DEF='uniform float uO,uCut,uSag,uGap,uLoss,uDmg,uHue,uSet,uOne,uK1,uSh;uniform vec3 uC;varying vec2 vS;varying float vLit;varying vec3 vHue;float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5453);}float cutPos(vec2 q){return q.x*6.+.35*sin(q.x*9.+q.y*1.7);}\n';
 const thM=new T.MeshPhysicalMaterial({color:COL.mam,roughness:.4,clearcoat:.4,side:T.DoubleSide});melt(thM,5);const th=mesh(tg,thM,nc.toArray(),{cast:false});th.frustumCulled=false;{const mk=thM.onBeforeCompile;thM.onBeforeCompile=q=>{mk(q);Object.assign(q.uniforms,tu);
  q.vertexShader='attribute vec3 aHue,aCen,aEnd;attribute vec2 aQ;\n'+DEF+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vS=aQ;vHue=aHue;vLit=(1.-uSet*step(.5,abs(mod(aQ.y,2.)-mod(uK1,2.))))*(1.-uOne*step(.5,abs(aQ.y-uK1)));
   vec2 id=vec2(floor(cutPos(aQ)),aQ.y);vec3 ce=mix(aCen,aEnd,uSag);ce.xy+=uSh*vec2(.24*sin(ce.y*1.7+.5)+.14*ce.y,.18*sin(ce.x*1.9));transformed=ce+(position-aCen)*mix(.22,1.,vLit)+uCut*.018*(vec3(h1(id),h1(id+7.),h1(id+13.))-.5);`);
  q.fragmentShader=DEF+q.fragmentShader.replace('#include <color_fragment>',`float cq=cutPos(vS),cn=floor(cq+.5),cd=abs(cq-cn)/6.;
   if(h1(vec2(cn,vS.y+3.))<uCut*1.02&&cd<uGap)discard;if(h1(vec2(floor(cq),vS.y+31.))<uLoss)discard;
   if(uO>0.&&nn(vQ*110.)*.9+.05<uO*smoothstep(.27,.21,distance(vQ,uC)))discard;
   #include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vHue,uHue)*mix(.35,1.,vLit);
   if(h1(vec2(cn,vS.y+57.))<uDmg*.3&&cd<uGap+.009)diffuseColor.rgb=vec3(.80,.04,.11);`).replace('#include <opaque_fragment>','if(!gl_FrontFacing)outgoingLight=mix(diffuse,vHue,uHue)*mix(.2,.5,vLit); // the inside seen through a cut looks like a solid end\n#include <opaque_fragment>')};thM.customProgramCacheKey=()=>'thread2'}cell.add(th);
 const pile=V(C[0]+nc.x-.7,C[1]+nc.y+.5,0);pile.z=H(pile.x,pile.y)+.3;
 const mtM=new T.MeshPhysicalMaterial({color:'#d9603f',roughness:.35,transparent:true,opacity:.42,depthWrite:false,clearcoat:.6}),uMt=melt(mtM,3,.4),mitos=[],rgM=new T.MeshStandardMaterial({color:COL.mam,roughness:.4,emissive:'#6b3606'});for(const [x,y,z,a] of [[-2,.7,.5,.4],[-1.7,-.8,.6,-.5],[-.95,1.35,.5,1.2],[1.95,.95,.4,-.6],[2.2,-.55,.5,.5],[.8,-1.5,.5,.1],[-2.6,-.1,.3,1.4]]){const e=new T.Group();e.add(mesh(new T.CapsuleGeometry(.24,.55,8,18),mtM,[0,0,0],{cast:false}),mesh(new T.TorusGeometry(.13,.028,8,24),rgM));e.children[0].renderOrder=3;e.position.set(x,y,z);e.rotation.set(0,0,a);cell.add(e);mitos.push(e)}
 // enzymes from the cell itself
 const eg=new T.IcosahedronGeometry(.2,3),ep=eg.attributes.position;for(let j=0;j<ep.count;j++){const v=V().fromBufferAttribute(ep,j),k=1+fbm(v.x*9,v.y*9,v.z*9)*.7-(v.x>.1&&Math.abs(v.y)<.06?.45:0);ep.setXYZ(j,v.x*k,v.y*k,v.z*k)}eg.computeVertexNormals();const enz=Array.from({length:14},()=>{const e=mesh(eg,std('#bfe08a',{roughness:.45}));e.userData=[tr()*TAU,tr()*TAU,.7+tr()*.8];s.add(e);return e});
 // bacteria: they come in through the crack, divide, and some burst and spill their own DNA
 bac.forEach(e=>e.userData.end={p:e.position.clone(),q:e.quaternion.clone(),s:e.scale.x});bug.forEach(b=>b.userData.p=b.position.clone());
 const doomed=BY.map((y,j)=>{const m=bm.clone(),b=new T.Group();b.add(mesh(cap,m),mesh(knot,km));b.children[1].scale.set(1,2,1);b.userData={y,m,ph:j*2,rz:.5-j*.6};s.add(b);return b});
 const track=(y,out)=>out.set(crackX(y),y,H(crackX(y),y)+1.7),pt=V();
 const bugs=(b,t)=>{bug.forEach((e,j)=>{const u=e.userData,pair=j%2?bug[j-1].userData:u,q=clamp((b*2.1-.06*(j>>1))/1),sp=j%2?smooth(.55,.72,b):1,yy=lerp(15,pair.p.y,ease(q));e.visible=b>0&&(j%2==0||b>.55);track(yy,pt);pt.lerp(pair.p,smooth(.8,1,q));e.position.copy(pt).lerp(u.p,j%2?sp:0);e.position.x+=Math.sin(t*.8+u.ph)*.08;e.rotation.z=lerp(Math.sin(yy*1.3)*.3,u.rz,smooth(.8,1,q))+Math.sin(t*.6+u.ph)*.09;const st=j%2==0&&bug[j+1]?Math.exp(-Math.pow((b-.55)/.05,2))*.5:0;e.scale.set(1,1+st,1)});
  doomed.forEach((e,j)=>{const u=e.userData,q=ease(clamp(b*2.4-.1*j)),p=smooth(.66+j*.05,.76+j*.05,b);e.visible=b>0&&p<1;track(lerp(15,u.y,q),pt);e.position.copy(pt);e.position.z+=.5;e.rotation.z=u.rz*q+Math.sin(t+u.ph)*.1;e.children[0].scale.setScalar(1+p*.8);u.m.opacity=.42*(1-p);e.children[1].scale.set(1+p,2+p,1+p);e.children[1].visible=p<.6});
  bac.forEach((e,j)=>{const u=e.userData.end,d=j%3,q=clamp((b-(.72+d*.05))/.17),z=ease(q),y=doomed[d].userData.y;e.visible=q>0;if(!q)return;track(y,pt);e.position.copy(pt).lerp(u.p,z);e.position.z+=Math.sin(z*Math.PI)*1.1;e.quaternion.copy(u.q);e.scale.setScalar(u.s*Math.min(1,q*5))})};
 function state(t,{m=1,cut=1,sag=1,gap=.02,loss=0,b=1,e=0,d=0,spin=0,hue=1,set=0,one=0,sh=0}){tu.uSh.value=sh;open.value=0;th.children.forEach(q=>q.visible=false);s.fog.near=45;s.fog.far=95;uMem.value=m;uNuc.value=clamp(m*1.15);uMt.value=m;for(const q of cell.children)q.visible=q===th||m<1;
  tu.uCut.value=cut;tu.uSag.value=sag;tu.uGap.value=gap;tu.uLoss.value=loss;tu.uDmg.value=d;tu.uHue.value=hue;tu.uSet.value=set;tu.uOne.value=one;
  mitos.forEach((q,j)=>{q.children[1].visible=m<.75;q.rotation.x=Math.sin(t*.7+j)*.15});nuc.rotation.y=th.rotation.y=Math.sin(t*.15)*.35*spin;cell.scale.setScalar(1+Math.sin(t*1.1)*.008*(1-m));bugs(b,t);
  enz.forEach((q,j)=>{const u=q.userData,k=t*1.1*u[2];q.visible=e>0;q.scale.setScalar(Math.max(.001,e));const a=1.45*(1-.25*Math.sin(k*1.7+j));q.position.set(C[0]+nc.x+Math.cos(u[0]+k)*a,C[1]+nc.y+Math.sin(u[1]+k*.8)*a,-1.35+nc.z+.5+Math.sin(u[0]+k*.9)*a*.8);q.rotation.set(k,k*1.3,j)});
  const sc=smooth(.55,.95,m);scrap.forEach((q,j)=>{q.visible=sc>0;q.scale.setScalar(Math.max(.01,sc));q.rotation.x=-.3+Math.sin(t*.7+j)*.05});dustp.material.uniforms.uV.value.set(Math.sin(t*.2)*.5,Math.cos(t*.17)*.5,0)}
 const near=(t,w,h,x=-3.4,y=1.1)=>({t:[x,y,-1],d:[-.22+Math.sin(t*.16)*.16,-.16+Math.sin(t*.13)*.08,1],w,h,far:200});
 return{parts:{s,cell,th,front,open,state,eg,near,rest:k=>drag(slump(front),k)},
  live:{scene:s,update:t=>state(t,{m:0,cut:0,sag:0,b:0,hue:0}),cam:t=>{const k=seg(t,.3,3);return near(t,lerp(21,11.5,k),lerp(16,8.4,k))},labels:[{text:'Cell membrane',pos:V(-7.4,-2.1,0),to:V(-5.75,-.35,-.6),a:t=>seg(t,3,3.8)},{text:'Nucleus',pos:V(-6.9,4.3,0),to:V(-4.2,2.05,-.6),a:t=>seg(t,4,4.8)},{text:'DNA threads',pos:V(-.6,4.3,0),to:V(-2.85,1.75,-.1),a:t=>seg(t,5,5.8)},{text:'Mitochondrion, with a small DNA ring',pos:V(-2.2,-2.1,0),to:()=>mitos[4].getWorldPosition(new T.Vector3()),a:t=>seg(t,6,6.8)}]},
  // the chromosomes where they are, inside the nucleus: first all, then one set, then a single one
  chrom:{scene:s,update:t=>state(t,{m:0,cut:0,sag:0,b:0,hue:seg(t,.6,2.4),set:seg(t,4.8,5.8)*(1-seg(t,12.6,13.4)),one:seg(t,8.8,9.8)*(1-seg(t,12.6,13.4))}),cam:t=>({t:[-3.25,1.3,-.9],d:[-.2+Math.sin(t*.2)*.25,-.12,1],w:lerp(4.4,3.9,seg(t,1,4)),h:lerp(3.3,3.5,seg(t,1,4)),far:60}),
   labels:[{text:'56 chromosomes, two of each kind',pos:V(-3.25,2.85,-.9),a:t=>seg(t,1.8,2.5)*(1-seg(t,4.6,5))},{text:'One set of 28 is about 3.4 billion letters',pos:V(-3.25,2.85,-.9),a:t=>seg(t,5.6,6.2)*(1-seg(t,8.5,8.9))},{text:'One chromosome is about 120 million letters on average',pos:V(-3.25,2.85,-.9),to:()=>th.localToWorld(front.clone()),a:t=>seg(t,9.6,10.2)*(1-seg(t,12.5,12.9))}]},
  die:{scene:s,update:t=>state(t,{m:0,cut:0,sag:0,b:0}),cam:t=>near(t,11.5,8.4),labels:[{text:'The cell gets no more oxygen',pos:V(-3.4,4.3,0),to:V(-3.0,3.05,-.6),a:t=>seg(t,3.6,4.4)}]},
  burst:{scene:s,update:t=>state(t,{m:clamp((t-1.2)/5),cut:0,sag:0,b:0,e:seg(t,4.8,6.4)}),cam:t=>near(t,11.5,8.4),labels:[{text:'The cell membrane bursts',pos:V(-3.4,4.3,0),to:V(-3.0,3.05,-.6),a:t=>seg(t,.6,1.4)*(1-seg(t,4.6,5.2))},{text:'Enzymes get loose',pos:V(-3.4,4.3,0),to:()=>enz[0].position,a:t=>seg(t,5.8,6.6)}]},
  invade:{scene:s,update:t=>state(t,{b:clamp((t-1)/9),loss:.12*clamp((t-1)/9)}),cam:t=>{const k=seg(t,0,1.8);return near(t,lerp(11.5,15,k),lerp(8.4,15.5,k),lerp(-3.4,3.2,k),lerp(1.1,.2,k))},labels:[{text:'Bacteria come in through a crack',pos:V(3.2,6.4,1),to:()=>bug[4].position,a:t=>seg(t,2,2.8)*(1-seg(t,5.2,5.8))},{text:'They divide',pos:V(4.4,6.4,1),a:t=>seg(t,5.8,6.4)*(1-seg(t,7.2,7.7))},{text:'Many burst, and their DNA breaks too',pos:V(4.4,6.4,1),a:t=>seg(t,7.8,8.5)}]},
  left:{scene:s,update:t=>state(t,{d:1,gap:.034,loss:.45,sh:1}),cam(t){const k=seg(t,0,3.5);return{t:[.8,lerp(2,.2,k),-.6],d:[-.28+Math.sin(t*.16)*.16+(1-k)*.4,-.22+Math.sin(t*.13)*.08,1],w:lerp(9,20,k),h:lerp(8,17,k),far:200}},
   labels:[{text:'Empty space where the cell was',pos:V(-1.6,5.9,0),to:V(-3.2,2.3,-2),a:t=>seg(t,3.2,4)},{text:'Mammoth DNA, in short pieces',pos:V(-3.4,-4.4,.6),to:pile,a:t=>seg(t,4.4,5.2)},{text:'Scrap of membrane',pos:V(-7.4,-2.3,.6),to:()=>scrap[0].position,a:t=>seg(t,5.6,6.4)},{text:'Bacteria in a crack',pos:V(2.6,-7,1),to:()=>bug[3].position,a:t=>seg(t,6.8,7.6)}]}}}

/* A 15 ml laboratory tube with a cone-shaped bottom, and a filling that can rise and fall. Centimetres. */
const inner=y=>y<2.4?lerp(.2,1.32,clamp(y/2.4)):1.32+(y-2.4)*.006;
export function tube(R){const g=new T.Group(),pts=[[0,-.14],[.32,-.14],[.36,-.02],[1.45,2.35],[1.5,11.4],[1.74,11.42],[1.74,11.75],[1.42,11.75],[1.38,11.4],[1.33,2.4],[.22,.0],[0,0]].map(p=>new T.Vector2(...p));
 const gm=new T.MeshPhysicalMaterial({color:'#dff2fb',roughness:.06,transparent:true,opacity:.09,side:T.DoubleSide,depthWrite:false,clearcoat:1,envMapIntensity:1.5,specularIntensity:1});const body=new T.Mesh(new T.LatheGeometry(pts,64),gm);body.renderOrder=6;g.add(body);
 for(let i=1;i<=8;i++){const l=new T.Mesh(new T.TorusGeometry(1.5,.018,6,20,i%2?.55:.95),new T.MeshBasicMaterial({color:'#dfeef5',transparent:true,opacity:.75}));l.rotation.set(Math.PI/2,0,-.1);l.rotation.z=.9;l.position.y=2.4+i;g.add(l)}
 return g}
export function filling(mat){const m=new T.Mesh(new T.BufferGeometry(),mat);let last=-1;m.fill=(level,peak=0)=>{const k=level*100+peak;if(Math.abs(k-last)<.2)return;last=k;m.visible=level>.03;const p=[new T.Vector2(0,.01)];for(let i=0;i<=10;i++){const y=Math.max(.01,level*i/10);p.push(new T.Vector2(inner(y)-.015,y))}if(level>2.4)p.splice(1,0);for(let i=9;i>=0;i--)p.push(new T.Vector2(Math.max(0,(inner(level)-.015)*i/10),level+peak*Math.pow(1-i/10,1.2)));m.geometry.dispose();m.geometry=new T.LatheGeometry(p,40)};return m}
function studio(R){const s=new T.Scene();s.environment=R.env;s.environmentIntensity=.55;s.add(backdrop('#0c1a22','#28444f','#101e26',260));s.add(new T.HemisphereLight('#dcefff','#26343c',.55));sun(s,'#fff3e2',2.6,[-16,34,24],24);
 const f=mesh(new T.CircleGeometry(150,64),new T.MeshStandardMaterial({color:'#20333c',roughness:.42,metalness:.1}),[0,-.2,0],{cast:false});f.rotation.x=-Math.PI/2;s.add(f);s.fog=new T.Fog('#20363f',90,240);return s}
function rack(){const g=new T.Group(),m=std('#2f7f95',{roughness:.45}),shape=(y)=>{const q=new T.Shape();q.moveTo(-6,-2.6);q.lineTo(6,-2.6);q.lineTo(6,2.6);q.lineTo(-6,2.6);for(const x of [-4,0,4]){const h=new T.Path();h.absarc(x,0,1.62,0,TAU);q.holes.push(h)}const o=mesh(new T.ExtrudeGeometry(q,{depth:.5,bevelSize:.08,bevelThickness:.08,bevelSegments:2}),m,[0,y,0]);o.rotation.x=-Math.PI/2;return o};g.add(shape(2.6),shape(7.2));for(const x of [-5.7,5.7])for(const z of [-2.2,2.2])g.add(mesh(new T.CylinderGeometry(.22,.22,7.9,12),m,[x,3.8,z]));return g}
const powderMat=R=>new T.MeshStandardMaterial({color:'#d9bd8c',roughness:1,bumpMap:R.noise,bumpScale:5});

export function grind(R){
 const s=studio(R),tooth=mesh(R.molarGeo,R.molarMat,[-4,24.5,0]);tooth.rotation.set(.12,-.2,.1);s.add(tooth);tooth.updateMatrixWorld(true);
 const ray=new T.Raycaster(V(0,0,.6),V(0,1,0));R.molarMat.side=T.DoubleSide;const hit=ray.intersectObject(tooth)[0]?.point||V(0,16.5,.6);
 // clamp stand
 const steel=std('#aab6bc',{metalness:.9,roughness:.28});s.add(mesh(new T.CylinderGeometry(.5,.5,38,20),steel,[-21,18.8,-2]),mesh(new T.BoxGeometry(11,1,9),std('#39464d',{roughness:.5}),[-20,.3,0]));const arm=mesh(new T.CylinderGeometry(.4,.4,6,16),steel,[-18.6,24.5,-1.2]);arm.rotation.z=Math.PI/2;s.add(arm,mesh(new T.BoxGeometry(2,2,2),std('#39464d'),[-21,24.5,-1.6]));
 const jm=std('#1f2a30',{roughness:.7});for(const a of [1,-1]){const j=mesh(new T.CapsuleGeometry(.55,4.6,6,12),jm,[-15.2,24.5+a*2.9,-.4]);j.rotation.z=Math.PI/2+a*.5;s.add(j)}
 const rk=rack();rk.position.set(hit.x,0,hit.z);s.add(rk);const tb=tube(R);tb.position.copy(rk.position);s.add(tb);const pow=filling(powderMat(R));pow.position.copy(tb.position);s.add(pow);
 // hand drill with a round burr
 const dr=new T.Group(),ax=V(.86,-.12,.62).normalize();const lathe=(p,m)=>mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),40),m);
 const burr=mesh(new T.IcosahedronGeometry(.62,1),new T.MeshStandardMaterial({color:'#d3b25f',metalness:.85,roughness:.35,flatShading:true}),[0,0,0]),shaft=lathe([[0,.3],[.16,.35],[.16,3],[.3,3.1],[.3,4],[0,4]],steel),head=lathe([[0,3.9],[.75,4],[.95,4.8],[.95,6.6],[1.15,7],[1.35,8.5],[1.3,15],[1.05,18],[.7,19],[0,19]],new T.MeshPhysicalMaterial({color:'#e9eef0',roughness:.25,clearcoat:.7})),ringm=lathe([[1.37,8.6],[1.45,8.7],[1.45,9.6],[1.36,9.7]],std('#1693ab',{roughness:.35}));
 dr.add(burr,shaft,head,ringm);dr.quaternion.setFromUnitVectors(V(0,1,0),ax);s.add(dr);
 const hole=mesh(new T.SphereGeometry(1,24,18),std('#24160c',{roughness:1}),hit.toArray(),{cast:false});s.add(hole);
 const r=rand(6),N=R.hi?620:420,gr=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std('#e3c998',{roughness:1}),N),o=new T.Object3D(),sd=Array.from({length:N},()=>[r(),r(),r(),r(),.035+r()*r()*.12]);gr.frustumCulled=false;s.add(gr);
 const haze=dots(90,()=>V((r()-.5)*4,(r()-.5)*4,(r()-.5)*4),{color:'#f1dcb4',size:1.5,opacity:0});haze.position.copy(hit);s.add(haze);
 return{scene:s,update(t){const on=seg(t,.5,1.7),k=clamp((t-1.8)/6.6),run=k>0&&k<1,off=seg(t,8.6,10);const b=V().copy(hit).addScaledVector(ax,lerp(16,-.15,on)+off*13);if(run)b.add(V(Math.sin(t*83)*.03+Math.sin(t*2.3)*.35,Math.sin(t*71)*.03,Math.cos(t*1.9)*.25));dr.position.copy(b);burr.rotation.y=shaft.rotation.y=t*(run?55:on>.3&&off<.3?25:0);
   const hr=.05+.95*Math.sqrt(k);hole.scale.set(hr,hr*.5,hr);hole.position.set(hit.x,hit.y+hr*.3,hit.z);const lev=2.9*Math.pow(k,.55);pow.fill(lev,.75*clamp(k*3));haze.material.uniforms.uO.value=run?.13:0;haze.material.uniforms.uV.value.set(Math.sin(t)*.4,-(t*.8%1.5),0);
   for(let i=0;i<N;i++){const a=sd[i],per=.62+a[3]*.25,born=1.8+a[0]*per,q=t-born,c=Math.floor(q/per),f=q/per-c;const alive=q>0&&born+c*per<8.4;if(alive){const w=f*per,fx=(a[1]-.5)*3.2,fz=(a[2]-.5)*3.2;const y=hit.y-.3+a[3]*2.4*w-46*w*w;const inT=clamp((hit.y-y)/(hit.y-11.8));const x=fx*Math.min(w*2.2,.42),z=fz*Math.min(w*2.2,.42);o.position.set(hit.x+x,Math.max(y,lev+.1),hit.z+z);o.scale.setScalar(y<lev?0:a[4]);o.rotation.set(t*7*a[1],t*5*a[2],0)}else o.scale.setScalar(0);o.updateMatrix();gr.setMatrixAt(i,o.matrix)}gr.instanceMatrix.needsUpdate=true},
  cam(t){const k=seg(t,0,2),e=seg(t,8.6,10.4);return{t:[lerp(-3,hit.x+.5,k),lerp(20,lerp(13.6,8.5,e),k),0],d:[-.1+Math.sin(t*.2)*.12,lerp(.28,.16,k),1],w:lerp(40,lerp(17,15,e),k),h:lerp(32,lerp(29,20,e),k),far:700}}}}

export function dissolve(R){
 const s=studio(R),rk=rack();s.add(rk);rk.position.z=0;rk.visible=false;const tb=tube(R);s.add(tb);const base=mesh(new T.CylinderGeometry(2.6,2.9,.9,48),std('#2f7f95',{roughness:.45}),[0,.25,0]);s.add(base);tb.position.y=.55;
 const back=new T.PointLight('#8fdcff',120,30,1.8);back.position.set(-3,7,-6);s.add(back);
 const pow=filling(powderMat(R));pow.position.y=.55;s.add(pow);const liq=filling(new T.MeshPhysicalMaterial({color:'#2f9cc9',transparent:true,opacity:.2,roughness:.12,depthWrite:false,clearcoat:1}));liq.position.y=.55;liq.renderOrder=4;s.add(liq);
 const surf=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshPhysicalMaterial({color:'#a9e2f5',transparent:true,opacity:.5,roughness:.05,side:T.DoubleSide,depthWrite:false}));surf.rotation.x=-Math.PI/2;surf.renderOrder=5;s.add(surf);
 const tip=new T.Group(),pm=new T.MeshPhysicalMaterial({color:'#eaf6fb',transparent:true,opacity:.42,roughness:.12,side:T.DoubleSide,depthWrite:false});tip.add(new T.Mesh(new T.LatheGeometry([[.1,0],[.2,2],[.5,5],[.62,5.6],[.62,7]].map(p=>new T.Vector2(...p)),32),pm),mesh(new T.LatheGeometry([[.05,.1],[.15,2],[.42,4.6],[0,4.6]].map(p=>new T.Vector2(...p)),24),new T.MeshPhysicalMaterial({color:'#5fb6d6',transparent:true,opacity:.7,roughness:.1})),mesh(new T.CylinderGeometry(.85,.7,9,32),new T.MeshPhysicalMaterial({color:'#e9eef0',roughness:.3,clearcoat:.6}),[0,11,0]));s.add(tip);
 const jet=mesh(new T.CylinderGeometry(.07,.09,1,12),new T.MeshPhysicalMaterial({color:'#8fd3ea',transparent:true,opacity:.8,roughness:.05}));s.add(jet);
 const r=rand(33),hm=helixMaterial({emissive:'#ffffff',emissiveIntensity:.0}),ms=D.pieces.filter(p=>p!==hero),fr=Array.from({length:R.hi?34:26},(_,i)=>{const m=i%4==0,p=m?ms[i]:D.others[i],h=mesh(helixGeometry(Math.min(p.n,95),COL[p.kind],[],{rad:5,tr:.36}),hm);h.scale.setScalar(.066);s.add(h);return{h,x:r()-.5,z:r()-.5,y:r(),a:r()*TAU,b:r()*TAU,ph:r()*TAU,t:r()}});
 const N=260,gr=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),std('#e3c998',{roughness:1}),N),o=new T.Object3D(),sd=Array.from({length:N},()=>[r()*TAU,Math.sqrt(r()),r(),r(),.02+r()*.045]);gr.frustumCulled=false;s.add(gr);
 return{scene:s,update(t){const pour=clamp((t-1.2)/3.6),dis=seg(t,3.6,9.4),lev=lerp(0,8.6,ease(pour)),pl=2.9*Math.pow(1-dis,.6);pow.fill(pl,.75*(1-dis)*(1-pour*.7));liq.fill(Math.max(lev,.0),0);const L=lev+.55;surf.visible=lev>pl;surf.position.y=L+.01;surf.scale.setScalar(inner(lev)-.02);
   const go=seg(t,0,.9),away=seg(t,5,6.2);tip.position.set(0,lerp(20,11,go)+away*12,0);const run=pour>0&&pour<1;jet.visible=run;const top=tip.position.y+.1,bt=Math.max(L,pl+.6);jet.scale.y=Math.max(.01,top-bt);jet.position.set(Math.sin(t*31)*.01,(top+bt)/2,0);
   for(let i=0;i<N;i++){const a=sd[i],k=clamp((dis*1.6-a[2]*.8)/.8),y=.7+k*(1.5+a[3]*6);o.position.set(Math.cos(a[0]+t*.7+k*3)*a[1]*inner(y-.55)*.85,Math.min(y,L-.1),Math.sin(a[0]+t*.7+k*3)*a[1]*inner(y-.55)*.85);o.scale.setScalar(k>0&&k<1&&lev>1?a[4]*(1-k*.9):0);o.updateMatrix();gr.setMatrixAt(i,o.matrix)}gr.instanceMatrix.needsUpdate=true;
   for(const f of fr){const k=seg(t,4+f.t*3.6,6.6+f.t*3.6);f.h.visible=k>0;if(!k)continue;const y=lerp(.8,1.4+f.y*6.7,k),q=inner(Math.max(0,y-.4))*.72;f.h.position.set(f.x*1.5*q+Math.sin(t*.45+f.ph)*.12,y+.55+Math.sin(t*.5+f.ph)*.12,f.z*1.5*q);f.h.rotation.set(t*.5+f.a,f.b+t*.15,f.a+Math.sin(t*.3+f.ph)*.5);f.h.scale.setScalar(.066*Math.min(1,k*2))}},
  cam(t){const k=seg(t,5,8.5),a=seg(t,0,1.4);return{t:[0,lerp(lerp(8,6.8,a),5.4,k),0],d:[Math.sin(t*.22)*.3,lerp(.24,.1,k),1],w:lerp(9,5,k),h:lerp(lerp(19,14.5,a),10,k),far:900}}}}
