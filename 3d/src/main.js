import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {loadModels} from './load.js';
import {D,READ,READDMG} from './data.js';
import {V,clamp,lerp,noiseTexture,COL,BASE} from './util.js';
import {dig,cells,grind,dissolve} from './scenes1.js';
import {mammothSide,dive,snip,unspool,ages,yearsAgo} from './scenes0.js';
import {mixture,reader,match,vote,genome,MATCH_END,READ_END,VOTE0} from './scenes2.js';
import {today,premises,scan,record,oneCell,allCells,repeats,whole,limits} from './scenes3.js';
const $=id=>document.getElementById(id),stage=$('stage'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const M=['mam','Mammoth'],B=['bac','Bacteria'],O=['oth','Other life'],X=['dmg','Damaged letter','dot'],F=['ink','Arrived flipped','ring'],E=['ele','Elephant'],Q=['diff','Real mammoth difference'],K=['','One colour for each kind of chromosome','many'],N=['','Colour shows the order along the DNA','many'],L=[...'ACGT'].map(c=>[c,c,'dot']),G=['gap','Nothing survived','gap'];
let digs;const dg=R=>digs||(digs=dig(R));
// The opening shows two views at once: the mammoth, and what happens in its tooth. tl gives the place on the timeline and the date.
const two=(a,b,tl)=>R=>({split:[mammothSide(R)[a],b(R)],tl});const AGO='About 40,000 years ago (38,000 BC)',yr=t=>Math.round(yearsAgo(t)/100)*100;
const S=[
 [two('walk',R=>mammothSide(R).cheek,()=>[0,AGO]),'A mammoth walks on the cold steppe','We go in through its cheek to a tooth in the jaw. Deep in the root of the tooth there are living cells.',9,[M]],
 [two('walk',R=>cells(R).live,()=>[0,AGO]),'Living cells sit in the root of its tooth','Each cell lies in a tiny cavity in the hard tooth. It has a membrane around it and a nucleus, where most of the DNA is.',7.5,[M]],
 [two('walk',R=>cells(R).chrom,()=>[0,AGO]),'The DNA is divided into chromosomes','Each cell has two sets of 28 chromosomes. The numbers of letters come from the Asian elephant, whose genome is about 3.4 billion letters long. The mammoth also had 28, and probably about as many letters.',12.5,[K]],
 [two('walk',R=>dive(R,cells(R)),()=>[0,AGO]),'Each chromosome is one long DNA thread','The thread is wound around protein spools and folded up. Closer in, it is two strands, joined by pairs of letters. The order of the letters is made up here.',15.5,L],
 [two('die',R=>cells(R).die,t=>[clamp((t-1.5)/2),t<2.7?AGO:'The moment of death']),'The mammoth dies','The heart stops, and no more oxygen reaches the cells. At first, the cells in the tooth still look whole, and so does the DNA.',6,[K]],
 [two('lie',R=>cells(R).burst,()=>[1.25,'Roughly hours to days after death']),'The cell membranes burst','Without energy, the cell can no longer hold itself together. The membranes break, and enzymes that were kept apart from the DNA get loose. The time is approximate, and cold makes it slower.',8,[K]],
 [two('lie',R=>snip(R,cells(R)),()=>[1.6,'Roughly days to weeks after death']),'Enzymes cut the DNA','Each chromosome is cut into perhaps hundreds of thousands of pieces, roughly a few hundred letters long, mostly between the spools. The cut ends probably stay close, because packed DNA can hardly move.',10,L],
 [two('lie',R=>unspool(R,cells(R)),()=>[1.75,'Later, but exactly when is not known']),'The protein spools decay','DNA wound around a spool is hard to cut. When the spools are gone, each coil opens by itself, but the big tangle stays tangled. The bare DNA can now be cut in more places, so the pieces get shorter.',18.5,[...L,['','Protein spool','prot']]],
 [two('bury',R=>cells(R).invade,t=>[1.75+.25*clamp((t-1)/4.5),t<5.5?'The same year, the body is buried':'The first years in the ground']),'It is buried, and bacteria move in','Bacteria eat the soft parts, enter through cracks and divide. Most of them die too, and then their DNA breaks up in the same way.',11.5,[M,B,O]],
 [two('decay',R=>ages(R,cells(R)),t=>[2+clamp((t-2.6)/1.4)+clamp((t-4)/11.2),yr(t)>0?`${yr(t).toLocaleString('en-US')} years ago`:'Today']),'40,000 years pass in the frozen ground','Water breaks the bare DNA, mostly early on, from perhaps 150 letters to about 55 on average. The 55 was measured in a real mammoth, but the start is a guess. Some letters also change, most often near the ends.',19,[...L,X]],
 [two('found',R=>cells(R).left,()=>[4,'Today']),'This is what is left today','The cells are gone, but short pieces of their DNA still lie on the mineral, probably close to where they once were. Bacteria and their DNA lie nearby. The picture is partly a best guess and not to scale.',9,[M,B,O,X]],
 [R=>dg(R).one,'You find a mammoth in the frozen ground','The cold has slowed the decay, so some of its DNA is still there after thousands of years. This is a scan of a real mammoth skeleton.',8,[]],
 [R=>dg(R).two,'You pick a tooth to sample','You only need a little powder from its root, not the whole tooth. Teeth and dense bone protect DNA well. The tooth shown is from an Asian elephant, the closest living relative.',7,[]],
 [grind,'You grind a little of it to powder','This is done in a very clean lab, so that DNA from people today does not get mixed in.',11,[]],
 [dissolve,'You dissolve the powder','The liquid breaks down the hard tooth, and the DNA inside it floats free. The DNA is drawn enormously enlarged.',11.5,[M,B,O]],
 [mixture,'The mammoth is not alone','All the DNA is broken into short pieces with ragged ends, and some letters are damaged. Often most of the pieces come from bacteria.',6,[M,B,O,X]],
 [reader,'A machine reads the pieces','Every light is one piece of DNA. Each letter gives its own colour, and millions of pieces are read at the same time.',READ_END,[X]],
 [match,'A computer finds the mammoth pieces','Each piece is compared with the genome of the elephant, a close relative. Mammoth pieces fit, and nearly all the others do not.',MATCH_END,[M,B,O,X,F]],
 [vote,'The pieces are stacked, and the letters vote','Damage usually hits only a few of the pieces, so it is outvoted. When all of them differ from the elephant, it is a real mammoth letter.',VOTE0+12,[M,X,Q]],
 [genome,'You have the mammoth genome, with gaps','Where no piece survived, we do not know the letters. More pieces from the same mammoth can fill some of the gaps.',11.5,[M,Q,G]],
 // The second part: a thought experiment by Rasmus
 [today,'This is how it is done today','You grind a little of the tooth, read the short loose pieces and fit them against the genome of a relative. It works, but grinding throws away one thing, which is where every piece lay.',9,[N]],
 [premises,'What if nothing had to be ground up?','Imagine a magical scanner. It scans every cell in the skeleton and the soil around it. It knows the exact place and direction of every piece and reads all its letters, and the computer has no limits. Nothing like it exists.',8,[]],
 [scan,'The scanner goes through everything','It passes through the whole skeleton and the soil, without touching them. Every piece of DNA that is left in any cell is found.',10,[]],
 [record,'Every piece is stored with its place','For each piece we now know where it lies, which way it points, how it is twisted and which letters it has. The letters here are made up.',7,L],
 [oneCell,'One cell only gives a hint','Pieces that once sat together still tend to lie close. But each piece has drifted a little by itself, so in a single cell the nearest piece can be the wrong one.',7.5,[N,['oth0','From elsewhere']]],
 [allCells,'All cells together show the answer','The cells are laid on top of each other, so that the white piece always lines up. Random drift goes in all directions and cancels out, so the real neighbours appear in the right order. This is a small simulation.',12,[N]],
 [repeats,'Overlaps and positions join the pieces','The DNA broke in different places in every cell, so the pieces overlap and can be joined. Some stretches are repeated, and there the letters fit in several places. The position then decides.',12.5,[N,['rep','Repeated stretch']]],
 [whole,'In theory, the whole genome comes out','Every chromosome is put together from end to end, with both the copy from the mother and the copy from the father. Damaged letters are outvoted by the other cells.',10.5,[K]],
 [limits,'When does it work, and when does it fail?','It works as long as neighbours tend to stay near each other. It fails if a part is gone from every cell, or if the pieces are fully mixed in nearly all of them. A rough estimate is that 40,000 years in a cool or dry place could work.',8,[N]]];
let R,ren,cam,cur=0,t=0,last=0,frozen=false,ready=false,W=1,H=1,built=[],yaw=0,pitch=0,drag=null,pr=1,slow=0,fast=0;
const lab=$('labels'),pill=$('pill'),read=$('read'),fade=$('fade'),tline=$('time'),wire=$('wire'),lead=$('lead');let nodes=[],leads=[],focus=0;
const panes=o=>o.split||[o],labelsOf=o=>panes(o).flatMap((p,i)=>(p.labels||[]).map(l=>({l,i})));
/* Changing step: the last picture stays on top and dissolves into the new scene, and when both steps
   show the same scene the camera glides from the old view to the new one. */
let old=null,from=[],shown=false;const DISS=.9,GLIDE=1.5;
// Step 1 to 2 is one zoom: the last picture of the tooth keeps growing while the cells in it appear.
function ghost(sec){const e=Math.min(1,sec/DISS),a=1-e*e*(3-2*e),z=old.zoom;if(!z){old.style.opacity=a;return e>=1}
 for(const c of old.children)if(c!==z)c.style.opacity=a;const u=Math.min(1,sec/1.7),f=clamp((u-.3)/.7);z.style.opacity=1-f*f*(3-2*f);z.firstChild.style.transform=`scale(${Math.exp(1.5*u)})`;return u>=1}
function leave(zoom){from=[];if(!ready||!shown||frozen||still)return;draw();const c=$('c'),d=document.createElement('div'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;const x=k.getContext('2d');x.drawImage(c,0,0);
 d.className='old';d.setAttribute('aria-hidden','true');d.style.cssText=`width:${W}px;height:${H}px`;d.append(k);for(const n of [lead,lab,$('hud'),wire,tline]){const e=n.cloneNode(true);d.append(e)}
 if(old){x.globalAlpha=+old.style.opacity;x.drawImage(old.firstChild,0,0,k.width,k.height);old.remove()}
 d.style.opacity=1;
 if(zoom){const q=rects(get(cur))[1],o=q.y?0:tline.offsetHeight;q.y+=o;q.h-=o;const m=k.width/W,z=document.createElement('div'),b=document.createElement('canvas');b.width=q.w*m;b.height=q.h*m;b.getContext('2d').drawImage(k,q.x*m,q.y*m,b.width,b.height,0,0,b.width,b.height);x.clearRect(q.x*m,q.y*m,b.width,b.height);z.style.cssText=`position:absolute;overflow:hidden;left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`;z.append(b);d.insertBefore(z,k.nextSibling);d.zoom=z}
 stage.append(d);old=d;old.t=0;from=panes(get(cur)).map(p=>({scene:p.scene,q:p.q}))}
function glide(q,f,a){if(!f||!f.q)return q;const D=GLIDE+.3*Math.max(0,Math.abs(Math.log(q.w/f.q.w))-1.5);if(t>=D)return q;const e=t/D,k=e*e*(3-2*e),g=(x,y)=>Math.exp(lerp(Math.log(x),Math.log(y),k)),m=(x,y)=>x.map((v,i)=>lerp(v,y[i],k)),n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
 // move the point looked at in step with the zoom, so that a zoom out does not swing sideways
 const s=g(f.q.w,q.w),z=Math.abs(Math.log(q.w/f.q.w))>.05?(s-f.q.w)/(q.w-f.q.w):k;return{t:f.q.t.map((v,i)=>lerp(v,q.t[i],z)),d:m(n(f.q.d),n(q.d)),w:s,h:g(f.q.h,q.h),far:Math.max(q.far||0,f.q.far||0)}}
function get(i){return built[i]||(built[i]=S[i][0](R))}
function show(i){leave(cur==0&&i==1);cur=clamp(i,0,S.length-1);const s=S[cur];t=still?s[3]:0;yaw=pitch=0;$('h').textContent=s[1];$('p').textContent=s[2];$('count').textContent=`${cur+1} of ${S.length}`;$('prev').disabled=cur==0;$('next').disabled=cur==S.length-1;
 $('legend').replaceChildren(...s[4].map(([c,n,k])=>{const e=document.createElement('span'),b=document.createElement('i');if(k)b.className=k;b.style.background=COL[c]||BASE[c]||{oth0:'#7d929d',rep:'#c06be0'}[c]||'';b.setAttribute('aria-hidden','true');e.append(b,n);return e}));
 if(!ready)return;fade.textContent='';const o=get(cur);tline.hidden=!o.split;wire.style.display=o.split?'':'none';focus=o.split?1:0;nodes=labelsOf(o).map(({l})=>{const d=document.createElement('div');d.textContent=l.text||'';if(l.plain)d.className='plain';return d});lab.replaceChildren(...nodes);const NS='http://www.w3.org/2000/svg';leads=labelsOf(o).map(({l})=>{if(!l.to)return null;const g=document.createElementNS(NS,'g');g.append(document.createElementNS(NS,'line'),document.createElementNS(NS,'circle'));g.lastChild.setAttribute('r',4.5);return g});lead.replaceChildren(...leads.filter(Boolean));read.replaceChildren();pill.textContent='';size();draw();
 clearTimeout(show.h);show.h=setTimeout(()=>{if(cur+1<S.length&&!built[cur+1]){for(const n of panes(get(cur+1))){n.update(0,ctx());ren.compile(n.scene,cam)}draw()}},1500)}
const ctx=()=>({aspect:W/H,W,H});
function size(){const b=stage.getBoundingClientRect();if(!ren||!b.width)return;W=b.width;H=b.height;ren.setPixelRatio(pr);ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
const up=V(0,1,0),tv=V(),dv=V(),sv=V(),pv=V();
// Two views sit side by side on a wide screen and on top of each other on a tall one.
function rects(o){if(!o.split)return[{x:0,y:0,w:W,h:H}];const g=3;return W>H*1.05?[{x:0,y:0,w:(W-g)/2,h:H},{x:(W+g)/2,y:0,w:(W-g)/2,h:H}]:[{x:0,y:0,w:W,h:(H-g)/2},{x:0,y:(H+g)/2,w:W,h:(H-g)/2}]}
function aim(q,c,k){const f=Math.tan(cam.fov*Math.PI/360),dist=Math.max(q.h/2/f,q.w/2/(f*c.aspect));cam.aspect=c.aspect;
 tv.set(...q.t);dv.set(...q.d).normalize();const el=clamp(Math.asin(dv.y)+pitch*k,-1.45,1.45),az=Math.atan2(dv.x,dv.z)+yaw*k;dv.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));cam.position.copy(tv).addScaledVector(dv,dist);cam.lookAt(tv);cam.near=dist*.02;cam.far=Math.max(q.far||0,dist*3);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function draw(){if(!ready)return;const o=get(cur),rs=rects(o),ls=labelsOf(o),off=o.split?tline.offsetHeight:0;ren.setScissorTest(!!o.split);
 panes(o).forEach((p,pi)=>{const b=rs[pi],top=o.split&&b.y==0?off:0,c={aspect:b.w/(b.h-top),W:b.w,H:b.h-top};p.update(t,c);const f=from[pi],q=glide(p.cam(t,c),f&&f.scene===p.scene?f:null);aim(q,c,pi==focus?1:0);p.q={...q,d:dv.toArray()};
  ren.setViewport(b.x,H-b.y-b.h,b.w,b.h-top);ren.setScissor(b.x,H-b.y-b.h,b.w,b.h-top);ren.render(p.scene,cam);const Y0=b.y+top,hh=b.h-top;
  if(p.mark&&o.split){sv.copy(p.mark()).project(cam);const x=b.x+(sv.x+1)/2*b.w,y=Y0+(1-sv.y)/2*hh,q=rs[1],side=q.x>0,rr=15;wire.setAttribute('viewBox',`0 0 ${W} ${H}`);const [c0,l1,l2]=wire.children;c0.setAttribute('cx',x);c0.setAttribute('cy',y);c0.setAttribute('r',rr);const set=(l,a,b2,d,e)=>{l.setAttribute('x1',a);l.setAttribute('y1',b2);l.setAttribute('x2',d);l.setAttribute('y2',e)};if(side){set(l1,x,y-rr,q.x,off);set(l2,x,y+rr,q.x,H)}else{set(l1,x-rr,y,0,q.y);set(l2,x+rr,y,W,q.y)}}
  const put=[];lab.classList.toggle('small',!!o.split&&b.w<300);
  ls.forEach(({l,i:li},i)=>{if(li!=pi)return;const e=nodes[i];if(!e)return;const a=l.a(t),ld=leads[i];e.style.opacity=a;if(ld)ld.style.opacity=a;if(!a)return;if(l.live){const v=l.live(t);if(e.textContent!=v)e.textContent=v}let x=0,y=0;const mw=Math.floor(b.w-12)+'px';if(e.style.maxWidth!=mw)e.style.maxWidth=mw;if(l.pos){sv.copy(typeof l.pos=='function'?l.pos(c):l.pos).project(cam);x=b.x+(sv.x+1)/2*b.w;y=Y0+(1-sv.y)/2*hh}const w=e.offsetWidth,h=e.offsetHeight;if(l.px!=null)x=l.px+w/2;if(l.bottom!=null)y=b.y+b.h-l.bottom-h/2;if(l.top)y=Y0+l.top(c)+h/2;y+=typeof l.dy=='function'?l.dy(c):l.dy||0;x=clamp(x,b.x+w/2+6,b.x+b.w-w/2-6);y=clamp(y,Y0+h/2+4,b.y+b.h-h/2-4);if(l.to){const hit=v=>put.find(r=>Math.abs(r.x-x)<(r.w+w)/2+3&&Math.abs(r.y-v)<(r.h+h)/2+3);for(let n=0,s=y>Y0+hh/2?-1:1,r;n<4&&(r=hit(y));n++)y=r.y+s*((r.h+h)/2+4);put.push({x,y,w,h})}e.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px)`;if(ld){sv.copy(typeof l.to=='function'?l.to():l.to).project(cam);const X=b.x+(sv.x+1)/2*b.w,Y=Y0+(1-sv.y)/2*hh,dx=X-x,dy=Y-y,k=Math.min(Math.abs(dx)>1e-3?w/2/Math.abs(dx):9e9,Math.abs(dy)>1e-3?h/2/Math.abs(dy):9e9,1),n=ld.firstChild,q=ld.lastChild;n.setAttribute('x1',x+dx*k);n.setAttribute('y1',y+dy*k);n.setAttribute('x2',X);n.setAttribute('y2',Y);q.setAttribute('cx',X);q.setAttribute('cy',Y)}})});
 if(o.tl){const [k,s]=o.tl(t);$('when').textContent=s;$('mark').style.left=10+k*20+'%';[...$('ticks').children].forEach((e,i)=>e.className=Math.floor(k+.02)==i?'on':'')}
 const p=o.pill?o.pill(t):'';if(p)pill.textContent=p;pill.style.opacity=p?1:0;
 if(o.read){const s=o.read(t);while(read.children.length>s.i+1)read.lastChild.remove();while(read.children.length<s.i+1){const b=document.createElement('b'),k=read.children.length;b.textContent=READ[k];b.style.color=BASE[READ[k]];read.append(b)}if(s.done)for(const k of READDMG){const b=read.children[k];b.style.background=COL.dmg;b.style.color='#fff'}}
 fade.style.opacity=0;shown=true}
function loop(now){requestAnimationFrame(loop);const ms=now-last;last=now;if(!ready||frozen)return;const dt=Math.min(.05,ms/1000||0);if(!still)t+=dt;if(old){old.t+=dt;if(ghost(old.t)){old.remove();old=null}}if(!drag){const k=Math.exp(-dt*1.1);yaw*=k;pitch*=k}
 // step down the resolution on slow devices
 if(ms>30&&ms<400&&t>1){if(++slow>40&&pr>1){pr=Math.max(1,pr-.35);slow=0;size()}}else slow=Math.max(0,slow-.5);draw()}
$('next').onclick=()=>show(cur+1);$('prev').onclick=()=>show(cur-1);$('again').onclick=()=>show(cur);
addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;if(['ArrowRight','PageDown'].includes(e.key))show(cur+1);else if(['ArrowLeft','PageUp'].includes(e.key))show(cur-1);else if(e.key=='r')show(cur);else if(e.key.toLowerCase()=='f'&&!e.repeat)full()});
const full=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})};
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const o=ready&&get(cur);if(o&&o.split){const b=stage.getBoundingClientRect(),r=rects(o)[1],n=e.clientX-b.left>=r.x&&e.clientY-b.top>=r.y?1:0;if(n!=focus){focus=n;yaw=pitch=0}}drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});stage.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.006;pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1.2,1.2);drag=[e.clientX,e.clientY]});for(const n of ['pointerup','pointercancel'])stage.addEventListener(n,()=>drag=null);
new ResizeObserver(()=>{size();draw()}).observe(stage);show(0);
window.__tick=(i,s)=>{frozen=false;show(i);frozen=true;t=s;if(old&&ghost(s)){old.remove();old=null}draw();ren.getContext().finish()};window.__freeze=(i,s)=>{frozen=true;if(old){old.remove();old=null}show(i);t=s;draw();ren.getContext().finish()};window.__ready=()=>ready;
window.__fps=async(i,from,n=45)=>{frozen=true;show(i);const gl=ren.getContext(),px=new Uint8Array(4),a=[];for(let k=0;k<n;k++){t=from+k/30;const s=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);a.push(performance.now()-s)}a.sort((x,y)=>x-y);return{ms:+a[n>>1].toFixed(1),p95:+a[Math.floor(n*.95)].toFixed(1),calls:ren.info.render.calls,tris:ren.info.render.triangles,pr}};
(async()=>{try{
 cam=new T.PerspectiveCamera(30,1,.1,1000);ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=.95;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 const small=Math.min(innerWidth,innerHeight)<600;pr=Math.min(devicePixelRatio||1,2);
 const pm=new T.PMREMGenerator(ren),env=pm.fromScene(new RoomEnvironment(),.04).texture,m=await loadModels();
 // turn the skeleton so that it stands on the ground facing +x, in metres
 const sg=m.skeleton.geometry;sg.applyMatrix4(new T.Matrix4().set(0,-.001,0,.6, 0,0,.001,1.722, -.001,0,0,.074, 0,0,0,1));sg.computeBoundingBox();const mg=m.molar.geometry;mg.applyMatrix4(new T.Matrix4().makeTranslation(-18,-7,-71));mg.applyMatrix4(new T.Matrix4().makeScale(.1,.1,.1));
 const mm=m.molar.material;mm.metalness=0;mm.roughness=.5;mm.aoMapIntensity=.8;R={env,noise:noiseTexture(),skeletonGeo:sg,skel:m.skeleton.material,molarGeo:mg,molarMat:mm,hi:!small};ready=true;show(0);requestAnimationFrame(loop)
}catch(e){console.error(e);fade.style.opacity=1;fade.textContent='This device could not show the 3D scenes. The text below still tells the whole story.'}})();
