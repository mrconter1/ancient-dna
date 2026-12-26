import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {loadModels} from './load.js';
import {D,READ,READDMG} from './data.js';
import {V,clamp,lerp,noiseTexture,COL,BASE} from './util.js';
import {dig,inside,grind,dissolve} from './scenes1.js';
import {mixture,reader,match,vote,genome,MATCH_END,READ_END,VOTE0} from './scenes2.js';
const $=id=>document.getElementById(id),stage=$('stage'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const M=['mam','Mammoth'],B=['bac','Bacteria'],O=['oth','Other life'],X=['dmg','Damaged letter','dot'],F=['ink','Arrived flipped','ring'],E=['ele','Elephant'],Q=['diff','Real mammoth difference'],G=['gap','Nothing survived','gap'];
let digs;const dg=R=>digs||(digs=dig(R));
const S=[
 [R=>dg(R).one,'You find a mammoth in the frozen ground','The cold has slowed the decay, so some of its DNA is still there after thousands of years. This is a scan of a real mammoth skeleton.',8,[]],
 [R=>dg(R).two,'You take out a tooth','Teeth and dense bone protect DNA better than most other parts of the body. The tooth shown is from an Asian elephant, the closest living relative.',7,[]],
 [inside,'Inside the tooth','The cells are long gone, but pieces of their DNA stick to the mineral around them. Bacteria came in later through cracks. This picture is partly a best guess and not to scale.',9,[M,B,O,X]],
 [grind,'You grind a little of it to powder','This is done in a very clean lab, so that DNA from people today does not get mixed in.',11,[]],
 [dissolve,'You dissolve the powder','The liquid breaks down the hard tooth, and the DNA inside it floats free. The DNA is drawn enormously enlarged.',11.5,[M,B,O]],
 [mixture,'The mammoth is not alone','All the DNA is broken into short pieces with ragged ends, and some letters are damaged. Often most of the pieces come from bacteria.',6,[M,B,O,X]],
 [reader,'A machine reads the pieces','Every light is one piece of DNA. Each letter gives its own colour, and millions of pieces are read at the same time.',READ_END,[X]],
 [match,'A computer finds the mammoth pieces','Each piece is compared with the genome of the elephant, a close relative. Mammoth pieces fit, and nearly all the others do not.',MATCH_END,[M,B,O,X,F]],
 [vote,'The pieces are stacked, and the letters vote','Damage usually hits only a few of the pieces, so it is outvoted. When all of them differ from the elephant, it is a real mammoth letter.',VOTE0+12,[M,X,Q]],
 [genome,'You have the mammoth genome, with gaps','Where no piece survived, we do not know the letters. More pieces from the same mammoth can fill some of the gaps.',11.5,[M,Q,G]]];
let R,ren,cam,cur=0,t=0,last=0,frozen=false,ready=false,W=1,H=1,built=[],yaw=0,pitch=0,drag=null,pr=1,slow=0,fast=0;
const lab=$('labels'),pill=$('pill'),read=$('read'),fade=$('fade');let nodes=[];
function get(i){return built[i]||(built[i]=S[i][0](R))}
function show(i){cur=clamp(i,0,S.length-1);const s=S[cur];t=still?s[3]:0;yaw=pitch=0;$('h').textContent=s[1];$('p').textContent=s[2];$('count').textContent=`${cur+1} of ${S.length}`;$('prev').disabled=cur==0;$('next').disabled=cur==S.length-1;
 $('legend').replaceChildren(...s[4].map(([c,n,k])=>{const e=document.createElement('span'),b=document.createElement('i');if(k)b.className=k;b.style.background=COL[c]||'';b.setAttribute('aria-hidden','true');e.append(b,n);return e}));
 if(!ready)return;fade.textContent='';const o=get(cur);nodes=(o.labels||[]).map(l=>{const d=document.createElement('div');d.textContent=l.text;if(l.plain)d.className='plain';return d});lab.replaceChildren(...nodes);read.replaceChildren();pill.textContent='';size();draw();
 clearTimeout(show.h);show.h=setTimeout(()=>{if(cur+1<S.length&&!built[cur+1]){const n=get(cur+1);n.update(0,ctx());ren.compile(n.scene,cam)}},1500)}
const ctx=()=>({aspect:W/H,W,H});
function size(){const b=stage.getBoundingClientRect();if(!ren||!b.width)return;W=b.width;H=b.height;ren.setPixelRatio(pr);ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
const up=V(0,1,0),tv=V(),dv=V(),sv=V(),pv=V();
function draw(){if(!ready)return;const o=get(cur),c=ctx();o.update(t,c);const q=o.cam(t,c),f=Math.tan(cam.fov*Math.PI/360),dist=Math.max(q.h/2/f,q.w/2/(f*c.aspect));
 tv.set(...q.t);dv.set(...q.d).normalize();const el=clamp(Math.asin(dv.y)+pitch,-1.45,1.45),az=Math.atan2(dv.x,dv.z)+yaw;dv.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));cam.position.copy(tv).addScaledVector(dv,dist);cam.lookAt(tv);cam.near=dist*.02;cam.far=Math.max(q.far||0,dist*3);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 ren.render(o.scene,cam);
 (o.labels||[]).forEach((l,i)=>{const e=nodes[i];if(!e)return;const a=l.a(t);e.style.opacity=a;if(!a)return;let x,y;if(l.pos){sv.copy(typeof l.pos=='function'?l.pos(c):l.pos).project(cam);x=(sv.x+1)/2*W;y=(1-sv.y)/2*H}const w=e.offsetWidth,h=e.offsetHeight;if(l.px!=null)x=l.px+w/2;if(l.bottom!=null)y=H-l.bottom-h/2;y+=typeof l.dy=='function'?l.dy(c):l.dy||0;x=clamp(x,w/2+6,W-w/2-6);y=clamp(y,h/2+4,H-h/2-4);e.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px)`});
 const p=o.pill?o.pill(t):'';if(p)pill.textContent=p;pill.style.opacity=p?1:0;
 if(o.read){const s=o.read(t);while(read.children.length>s.i+1)read.lastChild.remove();while(read.children.length<s.i+1){const b=document.createElement('b'),k=read.children.length;b.textContent=READ[k];b.style.color=BASE[READ[k]];read.append(b)}if(s.done)for(const k of READDMG){const b=read.children[k];b.style.background=COL.dmg;b.style.color='#fff'}}
 fade.style.opacity=still||frozen?0:clamp(1-t/.5)}
function loop(now){requestAnimationFrame(loop);const ms=now-last;last=now;if(!ready||frozen)return;const dt=Math.min(.05,ms/1000||0);if(!still)t+=dt;if(!drag){const k=Math.exp(-dt*1.1);yaw*=k;pitch*=k}
 // step down the resolution on slow devices
 if(ms>30&&ms<400&&t>1){if(++slow>40&&pr>1){pr=Math.max(1,pr-.35);slow=0;size()}}else slow=Math.max(0,slow-.5);draw()}
$('next').onclick=()=>show(cur+1);$('prev').onclick=()=>show(cur-1);$('again').onclick=()=>show(cur);
addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;if(['ArrowRight','PageDown'].includes(e.key))show(cur+1);else if(['ArrowLeft','PageUp'].includes(e.key))show(cur-1);else if(e.key=='r')show(cur)});
stage.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});stage.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.006;pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1.2,1.2);drag=[e.clientX,e.clientY]});for(const n of ['pointerup','pointercancel'])stage.addEventListener(n,()=>drag=null);
new ResizeObserver(()=>{size();draw()}).observe(stage);show(0);
window.__freeze=(i,s)=>{frozen=true;show(i);t=s;draw();ren.getContext().finish()};window.__ready=()=>ready;
window.__fps=async(i,from,n=45)=>{frozen=true;show(i);const gl=ren.getContext(),px=new Uint8Array(4),a=[];for(let k=0;k<n;k++){t=from+k/30;const s=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);a.push(performance.now()-s)}a.sort((x,y)=>x-y);return{ms:+a[n>>1].toFixed(1),p95:+a[Math.floor(n*.95)].toFixed(1),calls:ren.info.render.calls,tris:ren.info.render.triangles,pr}};
(async()=>{try{
 cam=new T.PerspectiveCamera(30,1,.1,1000);ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=.95;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 const small=Math.min(innerWidth,innerHeight)<600;pr=Math.min(devicePixelRatio||1,2);
 const pm=new T.PMREMGenerator(ren),env=pm.fromScene(new RoomEnvironment(),.04).texture,m=await loadModels();
 // turn the skeleton so that it stands on the ground facing +x, in metres
 const sg=m.skeleton.geometry;sg.applyMatrix4(new T.Matrix4().set(0,-.001,0,.6, 0,0,.001,1.722, -.001,0,0,.074, 0,0,0,1));sg.computeBoundingBox();const mg=m.molar.geometry;mg.applyMatrix4(new T.Matrix4().makeTranslation(-18,-7,-71));mg.applyMatrix4(new T.Matrix4().makeScale(.1,.1,.1));
 const mm=m.molar.material;mm.metalness=0;mm.roughness=.5;mm.aoMapIntensity=.8;R={env,noise:noiseTexture(),skeletonGeo:sg,skel:m.skeleton.material,molarGeo:mg,molarMat:mm,hi:!small};ready=true;show(0);requestAnimationFrame(loop)
}catch(e){console.error(e);fade.style.opacity=1;fade.textContent='This device could not show the 3D scenes. The text below still tells the whole story.'}})();
