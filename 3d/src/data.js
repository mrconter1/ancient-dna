// The same invented stretch of DNA and the same simulated damage as in the 2D version.
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const L=320, HOLES=[[116,133],[236,250]], DIFF=[60,176,290];
function simulate(seed){
 const r=rng(seed), B='ACGT', pick=()=>B[r()*4|0], gauss=()=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(TAU*r());
 const ele=Array.from({length:L},pick), mam=ele.slice();
 for(const d of DIFF) mam[d]={A:'G',G:'A',C:'T',T:'C'}[ele[d]];
 const len=()=>Math.round(clamp(52*Math.exp(.38*gauss()),28,130));
 const pieces=[]; let guard=0;
 while(pieces.length<40&&guard++<4000){
  const n=len(), s=Math.round(r()*(L+30))-15, e=s+n;
  if(s<0||e>L||HOLES.some(h=>s<h[1]&&e>h[0]))continue;
  const seq=mam.slice(s,e), dmg=[];
  // Damage sits mostly at the ends: C is read as T at the left end, G as A at the right end.
  for(let i=0;i<n;i++){
   if(seq[i]=='C'&&r()<.42*Math.exp(-i*.45)+.006){seq[i]='T';dmg.push(i)}
   else if(seq[i]=='G'&&r()<.42*Math.exp(-(n-1-i)*.45)+.006){seq[i]='A';dmg.push(i)}
  }
  pieces.push({kind:'mam',s,n,seq,dmg,flip:r()<.5});
 }
 // rows for the stack
 const rows=[]; pieces.slice().sort((a,b)=>a.s-b.s).forEach(p=>{let k=rows.findIndex(x=>x+4<=p.s);if(k<0){k=rows.length;rows.push(0)}rows[k]=p.s+p.n;p.row=k});
 const call=[],depth=[];
 for(let i=0;i<L;i++){const c={};let d=0;for(const p of pieces)if(i>=p.s&&i<p.s+p.n){const b=p.seq[i-p.s];c[b]=(c[b]||0)+1;d++}
  const top=Object.entries(c).sort((a,b)=>b[1]-a[1]); depth.push(d); call.push(d>=2&&top[0][1]*2>d?top[0][0]:null)}
 const others=[];
 for(let i=0;i<52;i++){others.push({kind:r()<.78?'bac':'oth',n:Math.round(clamp(70*Math.exp(.5*gauss()),30,190)),dmg:r()<.4?[r()*3|0]:[],flip:r()<.5})}
 return{ele,mam,pieces,rows:rows.length,call,depth,others};
}
function good(D){ // every called letter is right, and the close-up shows both damage and a real difference
 if(D.pieces.length<40||D.rows>13)return 0;
 for(let i=0;i<L;i++)if(D.call[i]&&D.call[i]!=D.mam[i])return 0;
 if(DIFF.some(d=>D.depth[d]<4))return 0;
 if(D.pieces.some(p=>p.dmg.some(i=>DIFF.includes(p.s+i))))return 0;
 let m=0;for(const p of D.pieces)for(const i of p.dmg)if(Math.abs(p.s+i-DIFF[1])<=8)m++;
 return m>=3;
}
export let D; for(let s=1;s<20000;s++){D=simulate(s);if(good(D)){D.seed=s;break}}
export const hero=D.pieces.filter(p=>p.dmg.length&&p.n>=44&&p.n<=60&&p.s>20).sort((a,b)=>b.dmg.length-a.dmg.length)[0]||D.pieces[0]; hero.flip=true; hero.hero=true;
// The hero was read from the opposite strand, so the machine sees it backwards with the partner letters.
export const READ=hero.seq.map(b=>({A:'T',T:'A',C:'G',G:'C'})[b]).reverse(), READDMG=hero.dmg.map(i=>hero.n-1-i);
