// The opening: the life, death and decay of the mammoth (left) and of its cells and DNA (right).
import * as T from 'three';
import {V,TAU,clamp,lerp,ease,seg,smooth,noise,fbm,rand,COL,BASE,PAIR,helixGeometry,helixMaterial,dots,backdrop,sun} from './util.js';
import {livingMammoth} from './mammoth.js';
const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o});
const SPEED=.85;
/* Left side: one scene, steered by a few numbers between 0 and 1. */
let steppe;
export function mammothSide(R){return steppe||(steppe=buildSteppe(R))}
function buildSteppe(R){
 const s=new T.Scene();s.fog=new T.FogExp2('#c3ced2',.021);s.add(backdrop('#6f97b8','#e6e0d2','#b9b7a4',150));s.environment=R.env;s.environmentIntensity=.4;
 const hemi=new T.HemisphereLight('#d5e6f5','#7d735c',1);s.add(hemi);const L=sun(s,'#ffe0b4',3.2,[5,7,6],6,1024);
 // uneven steppe that repeats every 24 metres, so that it can roll past under the walking animal
 const TILE=24,q=new T.Color();
 const loop=(x,z,f,k,o=4)=>{const a=x/TILE*TAU,R0=TILE/TAU*f;return fbm(40+Math.cos(a)*R0+k,40+Math.sin(a)*R0,z*f+k*3,o)};
 // each noise layer is measured first and scaled to about -1..1, so that the amounts below mean what they say
 const layer=(f,k,o)=>{const a=[];for(let i=0;i<700;i++)a.push(loop(i*.37%TILE,5-i*.713%26,f,k,o));a.sort((p,q)=>p-q);const m=a[350],w=(a[630]-a[70])/2||1;return(x,z)=>(loop(x,z,f,k,o)-m)/w};
 const hills=layer(.22,1),bumps=layer(.9,2,3),fine=layer(2.6,3,2),drift=layer(.45,6),mossy=layer(.6,8),muddy=layer(1.7,9,3),grassy=layer(.8,5);
 const path=z=>smooth(.7,2.6,Math.abs(z)),height=(x,z)=>(hills(x,z)*.13+bumps(x,z)*.045)*path(z)+fine(x,z)*.008;
 const snowAt=(x,z)=>smooth(.62,.85,drift(x,z)-hills(x,z)*.25+bumps(x,z)*.12); // snow lies in patches, mostly in the hollows
 const nx=R.hi?168:120,nz=R.hi?190:130,gg=new T.PlaneGeometry(TILE,1,nx,nz),gp=gg.attributes.position,gc=new Float32Array(gp.count*3),straw=new T.Color('#8f7b4d'),moss=new T.Color('#575435'),mudc=new T.Color('#4a3a29'),snowc=new T.Color('#e9eff2');
 for(let i=0;i<gp.count;i++){const X=gp.getX(i),v=.5+gp.getY(i),Z=8-v*20-Math.pow(v,3)*42;gp.setXYZ(i,X,height(X,Z),Z);const m=mossy(X,Z)*.5,d=muddy(X,Z);q.copy(straw).lerp(moss,clamp(.45+m)).lerp(mudc,clamp(smooth(.6,1.4,d)*.75+(1-path(Z))*.35)).lerp(snowc,snowAt(X,Z)*.95);gc.set([q.r,q.g,q.b],i*3);gg.attributes.uv.setXY(i,X/1.5,Z/1.5)}
 gg.setAttribute('color',new T.BufferAttribute(gc,3));gg.computeVertexNormals();{const a=gg.attributes.normal,w=nx+1;for(let k=0;k<=nz;k++){const l=k*w,e=l+nx,x=a.getX(l)+a.getX(e),y=a.getY(l)+a.getY(e),z=a.getZ(l)+a.getZ(e),n=1/Math.hypot(x,y,z);a.setXYZ(l,x*n,y*n,z*n);a.setXYZ(e,x*n,y*n,z*n)}}
 const gmat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,bumpMap:R.noise,bumpScale:5});gmat.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat g1=texture2D(bumpMap,vBumpMapUv).r,g2=texture2D(bumpMap,vBumpMapUv*5.).r;diffuseColor.rgb*=.45+.62*g1+.5*g2;')};
 const ground=new T.Group();for(const k of [-1,0,1,2]){const e=new T.Mesh(gg,gmat);e.receiveShadow=true;e.userData.k=k;ground.add(e)}s.add(ground);
 const hill=new T.Mesh(new T.PlaneGeometry(230,26,120,10),new T.MeshStandardMaterial({color:'#9aa9ae',roughness:1}));{const p=hill.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=(p.getY(i)+13)/26;p.setY(i,k*(7+9*fbm(p.getX(i)*.035,1,2,4))-1);p.setZ(i,-k*8)}hill.geometry.computeVertexNormals()}hill.position.z=-52;s.add(hill);
 // tufts of thin, bent grass that move in the wind, and some stones
 const r=rand(41),blade=new T.BufferGeometry();{const P=[],C=[],I=[],NN=[];for(let k=0;k<11;k++){const an=k*2.4,dx=Math.cos(an),dz=Math.sin(an),l=.17+.2*r(),b=.25+.6*r(),ox=(r()-.5)*.1,oz=(r()-.5)*.1,w=.0045+.003*r(),n=P.length/3,tone=.75+r()*.45;
   for(const [h,ww] of [[0,1],[.45,.85],[.8,.5],[1,0]]){const f=b*h*h*l,y=l*h*(1-.25*b*h);for(const e of ww?[-1,1]:[0]){P.push(ox+dx*f-dz*w*ww*e,y,oz+dz*f+dx*w*ww*e);NN.push(dx*.3,.95,dz*.3);const c=[lerp(.16,.62,h)*tone,lerp(.13,.50,h)*tone,lerp(.06,.24,h)*tone];C.push(...c)}}
   I.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4,n+3,n+5,n+4,n+4,n+5,n+6)}blade.setIndex(I);blade.setAttribute('position',new T.Float32BufferAttribute(P,3));blade.setAttribute('color',new T.Float32BufferAttribute(C,3));blade.setAttribute('normal',new T.Float32BufferAttribute(NN,3))}
 const N=R.hi?4200:2200,o=new T.Object3D(),mats=[],tint=[];let guard=0;while(mats.length<N&&guard++<N*8){const X=(r()-.5)*TILE,v=r(),Z=5.5-v*v*21-v*3,sn=snowAt(X,Z),cl=grassy(X,Z)*.55+.55;if(r()>clamp(cl)*(1-sn*.85)*lerp(.35,1,path(Z)))continue;o.position.set(X,height(X,Z)-.01,Z);o.rotation.set((r()-.5)*.25,r()*TAU,(r()-.5)*.25);o.scale.setScalar((.55+r()*.75)*lerp(.6,1,path(Z))*(1-sn*.3));o.scale.y*=.8+r()*.5;o.updateMatrix();mats.push(o.matrix.clone());tint.push(new T.Color().setHSL(.095+r()*.035,.25+r()*.25,.55+r()*.3))}
 const wind={value:0},gm=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});gm.onBeforeCompile=e=>{e.uniforms.uW=wind;e.vertexShader='uniform float uW;\n'+e.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 ip=instanceMatrix[3].xz;transformed.xz+=vec2(-.35-.35*sin(uW*1.7+ip.x*.6+ip.y*.4)-.12*sin(uW*5.1+ip.x*3.),.12*sin(uW*2.3+ip.y))*position.y*position.y*1.6;')};
 const stones=[];for(let i=0;i<46;i++){const X=(r()-.5)*TILE,Z=4.5-r()*20;if(Math.abs(Z)<1.1)continue;const k=.03+r()*r()*.16;o.position.set(X,height(X,Z)+k*.15,Z);o.rotation.set(r()*6,r()*6,r()*6);o.scale.set(k,k*.65,k*1.2);o.updateMatrix();stones.push(o.matrix.clone())}
 const sg=new T.IcosahedronGeometry(1,2);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),k=1+fbm(v.x*1.4,v.y*1.4,v.z*1.4)*.7;p.setXYZ(i,v.x*k,v.y*k,v.z*k)}sg.computeVertexNormals()}const stm=std('#77736a',{roughness:.95});
 const grass=[-1,0,1,2].flatMap(k=>[[blade,gm,mats],[sg,stm,stones]].map(([g,m,l],w)=>{const e=new T.InstancedMesh(g,m,l.length);l.forEach((x,i)=>{e.setMatrixAt(i,x);if(!w)e.setColorAt(i,tint[i])});e.receiveShadow=true;e.castShadow=!!w;e.frustumCulled=false;e.userData.k=k;s.add(e);return e}));
 // the animal: fur outside, the scanned skeleton inside
 const live=livingMammoth(R.hi),body=new T.Group(),grown={value:9},bw={value:0},sm=new T.MeshStandardMaterial({color:'#d9c49c',roughness:.6,aoMap:R.skel.aoMap,normalMap:R.skel.normalMap});
 sm.onBeforeCompile=q=>{q.uniforms.uG=grown;q.uniforms.uBW=bw;q.vertexShader='varying vec3 vW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');q.fragmentShader='uniform float uG,uBW;varying vec3 vW;\n'+q.fragmentShader.replace('#include <color_fragment>','if(vW.y<uG-.12&&vW.x<1.5)discard;if(vW.z>.0&&length((vW.xy-vec2(1.08,2.545))/vec2(1.5,1.))<uBW)discard;\n#include <color_fragment>')};
 const sk=new T.Mesh(R.skeletonGeo,sm);sk.receiveShadow=true;const caster=new T.Mesh(live.skinGeo,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));caster.castShadow=true;caster.customDepthMaterial=live.depth;body.add(live.group,sk,caster);s.add(body);
 const molar=new T.Mesh(R.molarGeo,R.molarMat);molar.scale.setScalar(.0085);molar.position.set(1.08,2.55,.105);molar.receiveShadow=true;body.add(molar);
 // mud that slides over the body, then snow on top
 const mg=new T.PlaneGeometry(22,22,150,150);mg.rotateX(-Math.PI/2);{const p=mg.attributes.position,c=new Float32Array(p.count*3),k1=new T.Color('#5b4634'),k2=new T.Color('#33271d');for(let i=0;i<p.count;i++){const X=p.getX(i)-.2,Z=p.getZ(i)+.2,d=Math.hypot(X/6.3,Z/4.9)+fbm(X*.4,Z*.4,3)*.18;p.setY(i,2.55*Math.exp(-Math.pow(d,6))-.35+fbm(X*.7,Z*.7,6)*.35*Math.exp(-d*d)+fbm(X*3,Z*3,2)*.06);q.copy(k1).lerp(k2,clamp(.5+fbm(X*1.6,Z*1.6,8)*1.5));c.set([q.r,q.g,q.b],i*3);mg.attributes.uv.setXY(i,X*.4,Z*.4)}mg.setAttribute('color',new T.BufferAttribute(c,3));mg.computeVertexNormals()}
 const mm=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,bumpMap:R.noise,bumpScale:3,transparent:true}),mud=new T.Mesh(mg,mm),wm=new T.MeshStandardMaterial({color:'#eef3f6',roughness:.9,transparent:true,opacity:0,bumpMap:R.noise,bumpScale:1}),white=new T.Mesh(mg,wm);mud.receiveShadow=true;mud.renderOrder=3;white.renderOrder=4;s.add(mud,white);
 const eg=new T.PlaneGeometry(60,60,120,120);eg.rotateX(-Math.PI/2);{const p=eg.attributes.position,c=new Float32Array(p.count*3),k1=new T.Color('#4d3a2b'),k2=new T.Color('#251b14');for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i);p.setY(i,.02+Math.max(0,fbm(X*.6,Z*.6,5))*.22);q.copy(k1).lerp(k2,clamp(.5+fbm(X*.9,Z*.9,2)*1.6));c.set([q.r,q.g,q.b],i*3);eg.attributes.uv.setXY(i,X*.4,Z*.4)}eg.setAttribute('color',new T.BufferAttribute(c,3));eg.computeVertexNormals()}const earth=new T.Mesh(eg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,bumpMap:R.noise,bumpScale:3}));earth.receiveShadow=true;s.add(earth);
 const fl=dots(1100,()=>V(r()*18,r()*8,r()*16),{size:.045,opacity:.9});fl.material.uniforms.uB.value.set(18,8,16);fl.material.uniforms.uMin.value.set(-9,0,-8);s.add(fl);
 const jaw=V(1.08,2.52,.15),jawAt=()=>body.localToWorld(jaw.clone());
 function set(t,{walk=0,dist=0,fall=0,cover=0,glass=0,rot=0,snow=0,storm=.35,day=1,win=0,bone=0}){
  const off=((dist%TILE)+TILE)%TILE;wind.value=t;for(const e of [...grass,...ground.children])e.position.x=e.userData.k*TILE-off;
  const f=fall*fall*(1.6-.6*fall),ph=dist/1.5,sw=ph*TAU;body.rotation.set(-Math.PI/2*.96*f+Math.sin(sw+.6)*.02*walk,Math.sin(sw)*.012*walk,Math.sin(sw*2+.4)*.008*walk);body.position.set(0,lerp(Math.sin(sw*2)*.018*walk,.72,f)-.12*cover,lerp(0,1.75,f));
  live.pose(walk,ph,1-f);live.sweep(9,t);live.rot(rot);live.win(win);bw.value=bone;molar.visible=win>0;live.group.visible=rot<1;grown.value=rot>.001||win>0?-1:9;caster.castShadow=rot<.6&&win<.2;sk.castShadow=!caster.castShadow;
  mud.visible=cover>0;mud.position.y=lerp(-3,0,cover);mm.opacity=1-glass*.78;earth.visible=glass>0;ground.visible=glass<=0;for(const e of grass)e.visible=glass<=0;mm.depthWrite=glass<.02;white.visible=snow>0;white.position.y=mud.position.y+.035;wm.opacity=snow*(1-glass);wm.depthWrite=false;
  fl.material.uniforms.uO.value=storm;fl.material.uniforms.uV.value.set(-t*1.1-dist,-t*1.1,t*.1);L.intensity=(3.2-1.3*snow)*lerp(.12,1,day);hemi.intensity=lerp(.4,1,day);s.environmentIntensity=lerp(.15,.4,day)}
 const side=(t,o={})=>({t:[.25,1.75,0],d:[.42+Math.sin(t*.16)*.12,.12,1],w:6.6,h:5.3,far:260,...o}),above=(t,k)=>({t:[lerp(.25,.35,k),lerp(1.75,.45,k),lerp(0,-.05,k)],d:[lerp(.42,.1,k)+Math.sin(t*.16)*.06,lerp(.12,1.05,k),1],w:lerp(6.6,6.9,k),h:lerp(5.3,5.4,k),far:260});
 const D0=1.75*SPEED,P=(update,cam,labels=[])=>({scene:s,update,cam,labels,mark:jawAt});
 return{
  walk:P(t=>set(t,{walk:1,dist:t*SPEED}),t=>side(t)),
  // through a round opening in the cheek and the jaw, to a tooth and its root
  cheek:{scene:s,update:t=>set(t,{walk:1,dist:t*SPEED,win:.52*seg(t,2,4),bone:.082*seg(t,4.2,5.4)}),cam(t){const k=seg(t,.6,5),k2=seg(t,6.6,8.8),ln=(a,b,k)=>Math.exp(lerp(Math.log(a),Math.log(b),k)),w=k2>0?ln(.5,.07,k2):ln(6.6,.5,k),q=side(t),e=1-Math.max(0,w-.5)/6.1,j=body.localToWorld(V(1.08,lerp(2.55,2.5,k2),.15));return{t:q.t.map((v,i)=>lerp(v,j.getComponent(i),e)),d:[lerp(q.d[0],.12,k),lerp(.12,.05,k),1],w,h:w*.8,far:260}},
   labels:[{text:'In through the cheek',pos:()=>jawAt().add(V(0,.6,0)),a:t=>seg(t,1.6,2.2)*(1-seg(t,3.9,4.3))},{text:'A tooth in the jaw',pos:()=>jawAt().add(V(0,.16,0)),to:jawAt,a:t=>seg(t,5.1,5.6)*(1-seg(t,6.8,7.2))},{text:'Into the root',pos:()=>jawAt().add(V(0,.1,0)),a:t=>seg(t,7.2,7.6)}]},
  die:P(t=>{const k=clamp((t-1)/1.5),d=t<1?t:1+1.5*(k-k*k/2);set(t,{walk:1-seg(t,1,2.5),dist:d*SPEED,fall:clamp((t-2.7)/1.7)})},t=>above(t,seg(t,2.9,5.6))),
  lie:P(t=>set(t,{fall:1,dist:D0,day:.5+.5*Math.cos(t*1.5),storm:.3}),t=>above(t,1)), // days and nights go by
  bury:P(t=>set(t,{fall:1,dist:D0,cover:seg(t,1,5.5),snow:seg(t,6,8.5),storm:.35+.6*seg(t,5.5,7)}),t=>above(t,1),[{text:'Mud and snow cover the body',pos:V(.2,2.6,-1.2),a:t=>seg(t,3.5,4.3)}]),
  decay:P(t=>set(t,{fall:1,dist:D0,cover:1,snow:1,glass:seg(t,.3,1.6),rot:clamp((t-3.8)/3.2)*1.02,storm:.3}),t=>above(t,1),[{text:'Seen through the ground',pos:V(.2,2.6,-1.2),a:t=>seg(t,1.2,2)*(1-seg(t,7,7.6))},{text:'Only the bones, tusks and teeth are left',pos:V(.2,2.6,-1.2),a:t=>seg(t,7.6,8.4)}]),
  found:P(t=>set(t,{fall:1,dist:D0,cover:1,snow:0,glass:1,rot:1.1,storm:.2}),t=>above(t,1))}}

/* How the DNA is packed: a piece of the thread in nanometres, with the double helix in true proportions. */
function packing(){const s=new T.Group();
 const K=8,pts=[],cen=[];pts.push(V(-78,-13,6),V(-68,-8,3),V(-60,-3,0),V(-52,2,-1));
 for(let i=0;i<K;i++){const c=V(-34+i*12.5,i%2?9:-7,(i%3-1)*3),up=i%2?1:-1,a0=up>0?Math.PI*1.12:Math.PI*.88;cen.push(c);const m=22;for(let j=0;j<=m;j++){const a=a0-up*j/m*1.65*TAU;pts.push(V(c.x+Math.cos(a)*4.3,c.y+Math.sin(a)*4.3,c.z+(j/m-.5)*4.6))}}
 pts.push(V(66,4,0),V(78,-4,4),V(92,-8,0));
 const cu=new T.CatmullRomCurve3(pts,false,'centripetal');cu.arcLengthDivisions=3000;const len=cu.getLength(),n=Math.floor(len/.34),S=2,tot=n*S,pos=[],F=[];
 let u=V(0,0,1),prev=null;const at=[];for(let i=0;i<=tot;i++){const p=cu.getPointAt(i/tot),t=cu.getTangentAt(i/tot);u.addScaledVector(t,-u.dot(t)).normalize();at.push([p,u.clone(),t.clone().cross(u)])}
 const strand=(i,ph)=>{const [p,a,b]=at[i],w=i/S/10.5*TAU+ph;return p.clone().addScaledVector(a,Math.cos(w)).addScaledVector(b,Math.sin(w))};
 const m=helixMaterial({vertexColors:false,color:COL.mam});for(const ph of [0,2.35]){const P=[],N=[],I=[],rad=6;let ps=[];for(let i=0;i<=tot;i++)ps.push(strand(i,ph));for(let i=0;i<=tot;i++){const t=ps[Math.min(tot,i+1)].clone().sub(ps[Math.max(0,i-1)]).normalize(),x=ps[i].clone().sub(at[i][0]).normalize(),y=t.clone().cross(x);for(let k=0;k<rad;k++){const a=k/rad*TAU,q=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));P.push(ps[i].x+q.x*.22,ps[i].y+q.y*.22,ps[i].z+q.z*.22);N.push(q.x,q.y,q.z)}if(i)for(let k=0;k<rad;k++){const l=(k+1)%rad,A=(i-1)*rad,B=i*rad;I.push(A+k,B+k,A+l,A+l,B+k,B+l)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const e=new T.Mesh(g,m);e.material.side=T.DoubleSide;s.add(e)}
 // each pair of letters is a rung in two halves, one colour per letter; the order of the letters is made up
 const lr=rand(8),gP=[],gL=[],rg=new T.InstancedMesh(new T.CylinderGeometry(.15,.15,1,8),new T.MeshStandardMaterial({roughness:.5}),n*2),mt=new T.Matrix4(),Y=V(0,1,0);for(let i=0;i<n;i++){const l0='ACGT'[lr()*4|0],a=strand(i*S+1,0),b=strand(i*S+1,2.35),d=b.clone().sub(a),l=d.length(),qr=new T.Quaternion().setFromUnitVectors(Y,d.normalize());for(const h of [0,1]){const L=h?PAIR[l0]:l0,c=a.clone().addScaledVector(d,l*(h?.75:.25));mt.compose(c,qr,V(1,l/2,1));rg.setMatrixAt(i*2+h,mt);rg.setColorAt(i*2+h,new T.Color(BASE[L]));if(c.x<-52){gP.push(c.x,c.y,c.z);gL.push('ACGT'.indexOf(L))}}}s.add(rg);
 // the spools: eight proteins in each
 const pg=new T.IcosahedronGeometry(1.95,3);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),k=1+fbm(v.x*.9,v.y*.9,v.z*.9)*.35;p.setXYZ(i,v.x*k,v.y*k,v.z*k)}pg.computeVertexNormals()}
 const pr=new T.InstancedMesh(pg,new T.MeshPhysicalMaterial({color:'#a9b7d6',roughness:.45,clearcoat:.4}),K*8);let c=0;for(const p of cen)for(let j=0;j<8;j++){const a=(j%4)/4*TAU+(j>3?.7:0);mt.compose(V(p.x+Math.cos(a)*1.5,p.y+Math.sin(a)*1.5,p.z+(j>3?1.25:-1.25)),new T.Quaternion().setFromEuler(new T.Euler(j,j*2,p.x)),V(.95,.95,.9));pr.setMatrixAt(c++,mt)}s.add(pr);
 // the letters themselves, written on the rungs; they fade in when the camera is close
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;{const x=cv.getContext('2d');x.font='800 108px system-ui,"Segoe UI",Roboto,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=20;[...'ACGT'].forEach((l,i)=>{x.strokeStyle='#0c171e';x.strokeText(l,64+i*128,68);x.fillStyle='#fff';x.fillText(l,64+i*128,68)})}
 const gg=new T.InstancedBufferGeometry();{const q=new T.PlaneGeometry(1,1);gg.index=q.index;gg.setAttribute('position',q.attributes.position);gg.setAttribute('uv',q.attributes.uv)}gg.setAttribute('aP',new T.InstancedBufferAttribute(new Float32Array(gP),3));gg.setAttribute('aL',new T.InstancedBufferAttribute(new Float32Array(gL),1));gg.instanceCount=gL.length;
 const glyph=new T.Mesh(gg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uM:{value:new T.CanvasTexture(cv)},uA:{value:0},uS:{value:.0028}},vertexShader:'attribute vec3 aP;attribute float aL;uniform float uS;varying vec2 vU;void main(){vU=vec2((uv.x+aL)*.25,uv.y);vec4 p=modelViewMatrix*vec4(aP,1.);p.xyz+=vec3(position.xy*.4,.24)*uS;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform sampler2D uM;uniform float uA;varying vec2 vU;void main(){vec4 c=texture2D(uM,vU);if(c.a*uA<.02)discard;gl_FragColor=vec4(c.rgb,c.a*uA);}'}));glyph.frustumCulled=false;glyph.visible=false;s.add(glyph);
 // places where an enzyme can cut: on the thread between two spools
 const cuts=[2,3,4].map(i=>{const mid=cen[i].clone().add(cen[i+1]).multiplyScalar(.5);let b=null,bd=9e9;for(const [p] of at){const d=p.distanceTo(mid);if(d<bd){bd=d;b=p}}return b.clone()}),uX={value:cuts.map(p=>new T.Vector4(p.x,p.y,p.z,0))};
 for(const q of new Set(s.children.slice(0,3).map(e=>e.material))){const mk=q.onBeforeCompile;q.onBeforeCompile=(e,g)=>{mk.call(q,e,g);e.uniforms.uX=uX;e.vertexShader='varying vec3 vP;\n'+e.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vP=(instanceMatrix*vec4(position,1.)).xyz;
  #else
  vP=position;
  #endif`);e.fragmentShader='uniform vec4 uX[3];varying vec3 vP;\n'+e.fragmentShader.replace('#include <color_fragment>','for(int i=0;i<3;i++)if(distance(vP,uX[i].xyz)<uX[i].w)discard;\n#include <color_fragment>')};q.customProgramCacheKey=()=>'cut'+q.type}
 return{g:s,spool:cen[4],line:V(3.5,13.4,0),cuts,uX,pg,glyph}}
const SC=.0028,pack=cl=>{const p=cl.parts;if(!p.pk){const pk=p.pk=packing();pk.g.scale.setScalar(SC);pk.g.position.copy(p.front).add(V(-7*SC,0,0));p.th.add(pk.g)}return p.pk};
const closeUp=(p,pk,w,c)=>{const dist=Math.max(w/2/c.aspect,w*.365)/Math.tan(Math.PI/12),o=clamp(Math.log(.75/w)/Math.log(.75/.29));p.open.value=o*1.1;pk.g.visible=o>0;p.s.fog.near=clamp(dist*2.1,.21,45);p.s.fog.far=clamp(dist*7,.7,95);return o};


/* From the single lit chromosome into its thread, down to the spools and the letters, only inwards.
   The packed DNA really sits inside the thread; the surface of the thread gives way to it as the camera gets close. */
export function dive(R,cl){const {s,cell,state}=cl.parts,pk=pack(cl),at=(x,y,z=0)=>pk.g.localToWorld(V(x,y,z)),W0=3.9,W1=.27,W2=.019,ln=(a,b,k)=>Math.exp(lerp(Math.log(a),Math.log(b),k)),width=t=>t<8.6?ln(W0,W1,seg(t,.8,5.4)):ln(W1,W2,seg(t,8.6,12));
 return{scene:s,update(t,c){state(t,{m:0,cut:0,sag:0,b:0,set:1,one:1});for(const v of pk.uX.value)v.w=0;closeUp(cl.parts,pk,width(t),c);const a=seg(t,10.8,11.8);pk.glyph.visible=a>0;pk.glyph.material.uniforms.uA.value=a},
  cam(t){cell.updateMatrixWorld(true);const w=width(t),p=at(-62,-4).lerp(at(7,0),smooth(.07,.24,w)).lerp(V(-3.25,1.3,-.9),clamp((w-W1)/(W0-W1)));return{t:p.toArray(),d:[-.2+Math.sin(t*.16)*.12,-.12,1],w,h:w*.8,far:Math.max(40,w*20)}},
  labels:[{text:'Into one chromosome',pos:V(-3.25,2.6,-.9),a:t=>seg(t,.3,.8)*(1-seg(t,2,2.5))},
   {text:'Protein spool',pos:()=>at(14,-24),to:()=>at(...pk.spool.toArray()),a:t=>seg(t,5.2,5.8)*(1-seg(t,8.4,8.8))},{text:'A long, unbroken DNA thread',pos:()=>at(7,25),to:()=>at(...pk.line.toArray()),a:t=>seg(t,6,6.6)*(1-seg(t,8.4,8.8))},
   {text:'Two strands, joined by pairs of letters',pos:()=>at(-62,-1.4),a:t=>seg(t,11.6,12.1)*(1-seg(t,13.8,14.2))},{text:'A pairs with T, and C pairs with G',pos:()=>at(-62,-1.4),a:t=>seg(t,14.3,14.8)}]}}

/* The enzymes at work: zoom in to the thread, where cuts open small gaps between the spools, and out again. Then the tangle sags as one. */
export function snip(R,cl){const {s,cell,state,eg}=cl.parts,pk=pack(cl),em=new T.MeshPhysicalMaterial({color:'#bfe08a',roughness:.45,clearcoat:.3}),W0=11.5,W1=.17,CT=[5.4,6.3,7.2];
 const ez=pk.cuts.map((c,i)=>{const e=new T.Mesh(eg,em);e.scale.setScalar(13);pk.g.add(e);return{e,c,off:V([-9,4,12][i],[17,-19,16][i],8)}});
 const at=(x,y,z=0)=>pk.g.localToWorld(V(x,y,z)),ln=(a,b,k)=>Math.exp(lerp(Math.log(a),Math.log(b),k)),width=t=>t<9.4?ln(W0,W1,seg(t,.6,4.4)):ln(W1,W0,seg(t,9.4,12.4)),mid=pk.cuts[1];
 return{scene:s,update(t,c){const w=width(t);state(t,{cut:seg(t,9.8,12.3),sag:seg(t,12.4,15.4),b:0,e:clamp((w-3)/5)*(1-seg(t,13,15))});const o=closeUp(cl.parts,pk,w,c);pk.glyph.visible=false;
   ez.forEach(({e,c,off},i)=>{const q=CT[i],near=seg(t,q-1.5,q-.2)*(1-seg(t,q+.35,q+1.8));pk.uX.value[i].w=1.6*seg(t,q-.1,q+.5);e.visible=o>0;e.position.copy(c).addScaledVector(off,1-near).add(V(0,off.y>0?2.2:-2.2,1.2));e.rotation.set(t*.5+i,t*.4,i*2)})},
  cam(t){cell.updateMatrixWorld(true);const w=width(t),p=at(mid.x,mid.y).lerp(V(-3.4,1.1,-1),(w-W1)/(W0-W1));return{t:p.toArray(),d:[-.22+Math.sin(t*.16)*.16,-.16+Math.sin(t*.13)*.08,1],w,h:w*.73,far:Math.max(40,w*20)}},
  labels:[{text:'An enzyme cuts between the spools',pos:()=>at(mid.x,mid.y+19),to:()=>ez[1].e.getWorldPosition(V()),a:t=>seg(t,4.6,5.2)*(1-seg(t,7,7.4))},{text:'The cut ends stay close together',pos:()=>at(mid.x,mid.y+19),to:()=>at(mid.x,mid.y),a:t=>seg(t,7.7,8.3)*(1-seg(t,9.5,9.9))},{text:'The tangle sags, twists and shears',pos:V(-3.4,4.3,0),a:t=>seg(t,12.6,13.3)}]}}

export const YEARS=40000,A0=3.4,A1=15.2;export const yearsAgo=t=>YEARS*(1-Math.pow(clamp((t-A0)/(A1-A0)),1.5));
const lnmix=(a,b,k)=>Math.exp(lerp(Math.log(a),Math.log(b),k));
/* One piece of DNA in the sagged tangle, drawn in nanometres, with its spool and the water around it. Two steps share it. */
function piece(R,cl){const P=cl.parts;if(P.pc)return P.pc;const s=new T.Group(),r=rand(19),o=new T.Object3D();
 s.scale.setScalar(SC);s.rotation.x=Math.PI/2;P.th.add(s);
 // a 130-letter piece that falls apart; most breaks come early
 const len=[34,44,29,23],bad=[[1,7],[0,42],[1,27],[2,21]],coil={value:1};let st=0;
 // the piece starts wound 1.6 turns around a spool (radius 4.3 nm) and unwinds in the shader; the double helix itself stays
 const mat=x=>{const m=helixMaterial();m.onBeforeCompile=q=>{q.uniforms.uB=coil;q.uniforms.uX={value:x};q.vertexShader='uniform float uB,uX;\n'+q.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
  float bk=max(uB,.0005),ba=(position.x+uX)*bk/4.3,bs=sin(ba),bc=cos(ba);objectNormal=vec3(objectNormal.x*bc-objectNormal.z*bs,objectNormal.y,objectNormal.x*bs+objectNormal.z*bc);`).replace('#include <begin_vertex>',`#include <begin_vertex>
  transformed=vec3(bs*4.3/bk-position.z*bs-uX,position.y+uB*(position.x+uX)*.095,(1.-bc)*4.3/bk-4.3*uB+position.z*bc);`)};return m};
 const pg=pack(cl).pg,spM=new T.MeshPhysicalMaterial({color:'#a9b7d6',roughness:.45,clearcoat:.4}),sp=Array.from({length:8},(_,j)=>{const e=new T.Mesh(pg,spM),a=(j%4)/4*TAU+(j>3?.7:0);e.position.set(Math.cos(a)*1.5,1+(j>3?1.25:-1.25),Math.sin(a)*1.5);e.rotation.set(j,j*2,0);s.add(e);return e});
 const NB=90,crumb=new T.InstancedMesh(new T.IcosahedronGeometry(.42,1),spM,NB),cd=Array.from({length:NB},(_,j)=>({p:sp[j%8].position.clone().add(V(r()-.5,r()-.5,r()-.5).multiplyScalar(2.6)),v:V(r()-.5,r()*.6,r()-.5).multiplyScalar(9),t:.1+(j%8)*.2+r()*.5,s:.5+r()*.7}));crumb.frustumCulled=false;s.add(crumb);
 const ps=len.map((n,i)=>{const hm=mat((st+n/2-65)*.34),g=new T.Group(),seq=Array.from({length:n},()=>'ACGT'[r()*4|0]),mk=d=>{const e=new T.Mesh(helixGeometry(n,COL.mam,d,{rad:6,tr:.24,seq,pair:true}),hm);g.add(e);return e},v=[mk([]),mk([bad[i][0]]),mk(bad[i])];const x=(st+n/2-65)*.34;st+=n;s.add(g);const off=[[-1.3,0,0,.03],[-.45,0,.12,-.02],[.4,0,-.1,.03],[1.25,0,.08,-.03]][i];return{g,v,x,off}});
 // water: one oxygen and two hydrogens
 const W=R.hi?150:100,ox=new T.InstancedMesh(new T.SphereGeometry(.17,12,8),new T.MeshPhysicalMaterial({color:'#e2574c',roughness:.3,clearcoat:.6}),W),hy=new T.InstancedMesh(new T.SphereGeometry(.11,10,8),new T.MeshPhysicalMaterial({color:'#f4f8fa',roughness:.3}),W*2),sd=Array.from({length:W},()=>[(r()-.5)*52,-.8+r()*9,-9+r()*18,r()*TAU,r()*TAU,.6+r()]),q=V();ox.frustumCulled=hy.frustumCulled=false;s.add(ox,hy);
 // cuts: when the three breaks happen; ts: when the spool starts to fall apart; when: when letters get damaged
 return P.pc={s,at:(x,y,z)=>s.localToWorld(V(x,y,z)),draw(t,{cuts,wound=0,ts=-99,when=null,bend=0,T0=t}){coil.value=wound;const a0=t-ts;
   sp.forEach((e,j)=>{const k=1-seg(a0,.1+j*.2,1.1+j*.2);e.visible=k>0;e.scale.setScalar(Math.max(.001,k)*.95)});crumb.visible=a0>0&&a0<5;if(crumb.visible){cd.forEach((c,j)=>{const a=a0-c.t,k=a<0?0:clamp(a*3)*(1-seg(a,1,3.2))*c.s;o.position.copy(c.p).addScaledVector(c.v,Math.max(0,a)*.3);o.rotation.set(j,a,0);o.scale.setScalar(k);o.updateMatrix();crumb.setMatrixAt(j,o.matrix)});crumb.instanceMatrix.needsUpdate=true}
   ps.forEach((p,i)=>{const free=[cuts[i-1],cuts[i]].filter(f=>f!=null),k=Math.max(...free.map(f=>seg(t,f,f+1.3))),e=seg(t,Math.min(...free),Math.min(...free)+.8)*.5+.5*k,w=when?when[i]:[1e9,1e9];p.g.position.set(p.x+p.off[0]*e,1,p.off[2]*e+bend*p.x*p.x);p.g.rotation.set(0,p.off[3]*e-Math.atan(2*bend*p.x),0);const b=(t>w[0])+(t>w[1]);p.v.forEach((m,n)=>m.visible=n==b);const f=Math.min(...w.map(w=>t>w?t-w:9));p.g.scale.setScalar(1+.06*Math.exp(-f*4))});
   sd.forEach((a,i)=>{const w=T0*a[5];q.set(a[0]+Math.sin(w*1.3+a[3])*1.2,a[1]+Math.sin(w*1.7+a[4])*.8,a[2]+Math.cos(w*1.1+a[3])*1.2);if(Math.hypot(q.y-1,q.z)<1.6)q.y+=2.4;o.position.copy(q);o.rotation.set(0,0,0);o.scale.setScalar(1);o.updateMatrix();ox.setMatrixAt(i,o.matrix);for(const e of [0,1]){const an=w*2+a[4]+e*1.82;o.position.set(q.x+Math.cos(an)*.2,q.y+Math.sin(an)*.2,q.z+Math.sin(a[3])*.05);o.updateMatrix();hy.setMatrixAt(i*2+e,o.matrix)}});ox.instanceMatrix.needsUpdate=hy.instanceMatrix.needsUpdate=true}}}
const pieceCam=(cl,pc,t,w,out)=>{const {cell,near}=cl.parts;cell.updateMatrixWorld(true);const n=near(t,w,w*.73),p=pc.at(0,1,0);if(!out)p.lerp(V(-3.4,1.1,-1),clamp((w-.15)/11.35));return{t:p.toArray(),d:n.d,w,h:w*.73,far:Math.max(40,w*20)}};

/* The spools decay: enzymes that eat protein take the spool apart, the DNA unwinds, and then it can be cut where it was shielded. */
export function unspool(R,cl){const {s:sc,state,rest,eg}=cl.parts,pc=piece(R,cl),TS=4.6,CUT=10.2,mk=(c,k)=>{const e=new T.Mesh(eg,new T.MeshPhysicalMaterial({color:c,roughness:.45,clearcoat:.3}));e.scale.setScalar(k);pc.s.add(e);return e};
 const eat=[[-15,4,-9,-3.4,3.6,-2.4],[14,4,10,3.2,3.8,2.6]].map(p=>({e:mk('#e58fd0',10),p})),snipper=mk('#bfe08a',12),width=t=>t<6?lnmix(11.5,.078,seg(t,.2,3.2)):lnmix(.078,.15,seg(t,6,8.4));
 return{scene:sc,update(t,c){state(t,{b:0});pc.s.position.copy(rest(0));pc.s.position.z+=.05;closeUp(cl.parts,{g:pc.s},width(t),c);pc.draw(t,{cuts:[null,CUT,null],wound:1-seg(t,6,8.6),ts:TS});
   eat.forEach(({e,p},i)=>{const k=seg(t,3.1+i*.3,4.5+i*.3)*(1-seg(t,6.6,8.4)),w=Math.sin(t*2.4+i*2);e.visible=t>2.6&&t<8.4;e.position.set(lerp(p[0],p[3]*(1+.15*w),k),lerp(p[1],p[4],k),lerp(p[2],p[5],k));e.rotation.set(t*.7,i+t*.5,0)});
   const k=seg(t,8.6,CUT-.1)*(1-seg(t,CUT+.6,CUT+2.4));snipper.visible=t>8.4&&t<CUT+2.6;snipper.position.set(lerp(12,4.4,k),lerp(5,2.6,k),lerp(-17,-.4,k));snipper.rotation.set(t*.5,t*.4,1)},
  cam:t=>pieceCam(cl,pc,t,width(t)),
  labels:[{text:'Enzymes break down the protein spool',pos:()=>pc.at(0,1,-13),a:t=>seg(t,3.6,4.2)*(1-seg(t,6.1,6.5))},{text:'The DNA unwinds, but stays a double helix',pos:()=>pc.at(0,1,-13),a:t=>seg(t,6.6,7.2)*(1-seg(t,8.8,9.2))},{text:'Nothing shields it now, so it is cut here too',pos:()=>pc.at(0,1,-13),a:t=>seg(t,9.3,9.9)}]}}

/* Water at work on the same piece through 40,000 years: zoom in, and out again. */
export function ages(R,cl){const {s:sc,state,rest}=cl.parts,pc=piece(R,cl),W2=4.6,Z1=A1+.3,END=A1+3.6,at=pc.at,width=t=>t<Z1?lnmix(11.5,.15,seg(t,.2,A0-.3)):lnmix(.15,W2,seg(t,Z1,END-.4)),past=t=>1-yearsAgo(t)/YEARS,when=[[6.5,13.6],[8.4,10.2],[7.4,11.8],[9.5,14.3]];
 return{scene:sc,update(t,c){const k0=past(t),cold=seg(t,A0+2,A0+4.5);state(t,{gap:lerp(.02,.034,k0),loss:lerp(.12,.45,k0),d:k0,sh:k0,hue:.15});pc.s.children.forEach(e=>{if(e.geometry===cl.parts.eg)e.visible=false});pc.s.position.copy(rest(k0));pc.s.position.z+=.05;closeUp(cl.parts,{g:pc.s},width(t),c);
   pc.draw(t,{cuts:[A0+1,-9,A0+2.3],when,bend:.0045*seg(t,A0+1,A1),T0:t<A0+2?t:A0+2+(t-A0-2)*lerp(1,.25,cold)})},
  cam:t=>pieceCam(cl,pc,t,width(t),t>=Z1),
  labels:[{live:t=>`Average length: about ${(n=>n>100?Math.round(n/10)*10:Math.round(n/5)*5)(55+95*Math.exp(-14*past(t)))} letters`,pos:()=>at(0,1,0),bottom:14,a:t=>seg(t,A0-.6,A0)},{text:'Water breaks the DNA, mostly early on',pos:()=>at(0,1,-13),a:t=>seg(t,A0+.4,A0+1)*(1-seg(t,A0+4,A0+4.6))},{text:'In the cold, letters change slowly (red)',pos:()=>at(0,1,-13),a:t=>seg(t,A0+4.8,A0+5.5)*(1-seg(t,Z1-.3,Z1+.1))},{text:'Neighbours stay close as it twists and shears',pos:()=>at(0,1,-480),a:t=>seg(t,END-1,END-.4)}]}}
