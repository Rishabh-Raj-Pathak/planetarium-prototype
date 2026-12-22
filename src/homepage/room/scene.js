/* The audience room: who sits where, how each person and seat is lit, and the walk-in. Ported from
   audience-room/source/scene.js, the script that drew the Figma frames. Added here: `x0` and `x1`, the part of the room
   on screen, so windows wider than the frame get more seats at the ends of the rows instead of a cut edge. */
import { ARM, DIG, EAR, EARI, EARL, HAIR, NECK, R1, RND, ROLL, SEAT, SEATI, SKULL, STAND, TORSO, WEAR, caps, clamp, cres, lerp, ln, mix, setPx, sheen } from './theatre.js'

// ops: every shape goes to a row layer, so a row of people is a few dozen vectors instead of hundreds
const M=(k,x,y,o={})=>{const t=(o.rot||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),f=o.flip||1,sh=o.shear||0,px=o.px||0,py=o.py||0,sx=o.sx||1;return(u,v)=>{u*=f;const a=u-px,b=v-py;let U=px+a*c-b*s,V=py+a*s+b*c;U*=sx;return[R1(x+U*k),R1(y+(V+sh*U)*k)]}};
const F1=v=>Math.round(v*10)/10;
const tf=(d,m)=>{const t=d.match(/[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?/g)||[];let o='',h=null,first=true;for(const q of t){if(/[MLCZ]/.test(q)){o+=q;first=true;continue}if(h===null){h=+q;continue}const p=m(h,+q);o+=(first?'':' ')+F1(p[0])+','+F1(p[1]);h=null;first=false}return o};
const C2={
 dark:{skin:['#2c3340','#232936','#1b202b','#343945'],hair:['#0a0d13','#0d1016','#11151c','#151924'],hot:['#123a63','#0f4a5c','#1a3f86'],cloth:['#141a25','#101c2f','#0f2229','#1a1a28','#1f2632'],
  shade:'#03050a',strand:'#5f7fae',seam:'#50688c',tie:'#2f5590',gear:'#191e29',plate:'#8fb6e8',
  lit:[['#2f7df2',22,0,1.3,.10],['#3f8cff',10,.03,1.2,.26],['#86c2ff',4.4,.1,1,.55],['#eef6ff',1.9,.1,1,1]]},
 light:{skin:['#d3d6f3','#b4bbe6','#98a2da','#e4e6f8'],hair:['#262c74','#363e90','#1d2260','#5560b0'],hot:['#3a97f5','#46cdea','#5c86f4'],cloth:['#f6f7ff','#cfdefc','#b5e6f0','#9dbaf6','#8393e0'],
  shade:'#1b1f5c',strand:'#b9c6fb',seam:'#4650a8',tie:'#5fd0e6',gear:'#f1f3ff',plate:'#ffffff',
  dim:[[26,.05,1.2,.10],[12,.05,1.2,.12]],lit:[['#ffffff',16,0,1.3,.16],['#ffffff',7,.05,1.1,.32],['#ffffff',2,.1,1,.85]]}};
const Z={torso:0,torsoD:1,torsoL:2,neck:3,neckS:4,coll:5,collD:6,collL:7,seam:8,skin:9,skinD:10,skinL:11,ear:12,earL:13,fade:14,hair:15,strand:16,hairD:17,hairL:18,part:19,x:20,xs:21,xD:22,xL:23,loose:24};
// a raised hand as the people behind it see it: the back of a right hand, palm to the stage, thumb towards the head, wrist
// at 0,0. The fingers start behind the knuckles, the nails face us, and a hand with one finger up hides the folded ones and
// the thumb. d: shapes from back to front, the last is the back of the hand. f: which of them end in a nail, [x0,y0,x1,y1,r,shift]
const BACK='M-14.500,8C-15.500,-4 -19,-16 -20.500,-30C-21,-38 -17,-43 -12,-43C-8,-46 -2,-46.500 1,-44.500C5,-46.500 9.500,-45.500 12,-42.500C16.500,-42.500 21,-39 21.500,-33C21.500,-20 16.500,-6 14.500,8Z',FIST='M-14.500,8C-15.500,-2 -21,-10 -21,-24C-21,-36 -17,-44 -11,-45.500C-7,-49.500 -1,-49.500 2,-47C6,-49 10.500,-47.500 13,-43.500C18,-43.500 21.500,-39 21.500,-32C21.500,-20 16.500,-6 14.500,8Z';
// its two long edges: the one towards the light is lit. The knuckles are not, or they read as a cuff
const EDGE=[ln([-14,4],[-15.500,-6],[-19.500,-18],[-20.200,-32]),ln([14,4],[16.500,-8],[21,-20],[21,-33])];
const FING=[[-13,-34,-20,-81,7.4,6.2],[-4,-37,-6,-91,7.6,6.4],[5.8,-36,9,-87,7.4,6.2],[14.6,-31,22,-71,6.8,5.6]],UP=[-11.5,-36,-13,-89,7.6,6.4];
const HAND={
 open:{d:[caps(-11,-6,-31,-39,8.6,6.2),...FING.map(q=>caps(...q)),BACK],f:[[-11,-6,-31,-39,6.2,-1.6],...FING.map(q=>[q[0],q[1],q[2],q[3],q[5],0])],j:FING,kn:[[-12.500,-36],[-3.500,-39.500],[6.500,-38],[15,-33]]},
 one:{d:[caps(...UP),FIST],f:[[UP[0],UP[1],UP[2],UP[3],UP[5],0]],j:[UP],kn:[[-12.500,-36],[-3,-40],[7,-39],[15.500,-34]]}};
// a nail: a small rounded plate just short of the tip, lying along the finger
const nail=([x0,y0,x1,y1,w,sh])=>{const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,a=w*.5,p=(t,n)=>R1(x1+ux*t-uy*(n+sh))+','+R1(y1+uy*t+ux*(n+sh));return`M${p(-4,-a)}C${p(-5.6,-a*.6)} ${p(-5.6,a*.6)} ${p(-4,a)}L${p(1,a)}C${p(4.4,a*.8)} ${p(4.4,-a*.8)} ${p(1,-a)}Z`};
// the creases over a finger's two joints, and the knuckles and tendons on the back of the hand
const creases=H=>H.j.map(([x0,y0,x1,y1,w])=>{const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L;return[.46,.52].map(t=>{const x=lerp(x0,x1,t),y=lerp(y0,y1,t),a=w*.5;return ln([x-uy*a,y+ux*a],[x-uy*a*.4+ux*1.2,y+ux*a*.4+uy*1.2],[x+uy*a*.4+ux*1.2,y-ux*a*.4+uy*1.2],[x+uy*a,y-ux*a])}).join('')}).join('');
const knuckles=H=>H.kn.map(([x,y])=>ln([x-3.4,y+1.5],[x-1.6,y+4],[x+1.6,y+4],[x+3.4,y+1.5])).join(''),tendons=H=>H.kn.map(([x,y])=>ln([x*.96,y+8],[x*.8,y+14],[x*.62,y+20],[x*.5,y+27])).join('');
export function people(mode,add,o){const r=RND(o.seed),dark=mode==='dark',C=C2[mode],pick=a=>a[Math.floor(r()*a.length)],k=o.k,lod=o.lod,hot=o.hot?1:0;setPx(k);
 const body=M(k,o.x,o.y,{shear:o.shear*.6}),head=M(k,o.x+o.turn*3*k,o.y,{rot:o.tilt,px:0,py:-26});
 const t=o.t,H=HAIR[t](r),w=.9+r()*.14,sl=-2+r()*9,sk=t==='bald'?C.skin[(r(),1)]:pick(C.skin),hr=pick(C.hair),ci=pick(hot?C.hot:C.cloth),c2=mix(ci,dark?'#4a74b4':'#3a48b8',dark?.2:.12),l=o.l,sm=k*1.5;
 // round forms: lit side to shaded side, one gradient a person in the front rows
 const vol=(c,m,cy,rad,up,dn)=>{if(lod>1)return{fill:c};const a=m(l[0]*rad,cy+l[1]*rad),b=m(-l[0]*rad,cy-l[1]*rad);return{fill:[mix(c,dark?'#4f86d8':'#ffffff',up),c,mix(c,C.shade,dn)],vec:[...a,...b]}};
 const L=(z,d,m,s=1,cut=1e9)=>{if(!dark&&z!=='coll'&&lod<2)for(const[wd,b,p,op]of C.dim)add(Z[z+'D'],{fill:C.shade,op},tf(cres(d,[-l[0],-l[1]],wd*s,b,p,cut),m));C.lit.forEach(([c,wd,b,p,op],i)=>{if(i<C.lit.length-(4-lod))return;add(Z[z+'L']+i*.1,{fill:c,op,light:1,hot},tf(cres(d,l,wd*s*(lod>1&&i>1?1.5:1),b,p,cut),m))})};
 const T=o.stand?STAND.coat:TORSO(w,sl),W=WEAR[o.wr](w);
 if(o.stand){const pt=mix(ci,C.shade,dark?.35:.55);for(const[d,c,z]of[[STAND.shoeR,C.gear,-9],[STAND.legR,mix(pt,C.shade,.25),-8],[STAND.shoeL,C.gear,-7],[STAND.legL,pt,-6],[STAND.handL,sk,-5],[STAND.handR,sk,-5]]){add(z,{fill:c},tf(d,body));C.lit.slice(-2).forEach(([c2,wd,b,p,op],i)=>add(z+.1+i*.1,{fill:c2,op:op*.7,light:1,hot},tf(cres(d,l,wd,b,p,1e9,60),body)))}
  for(const d of[STAND.armL,STAND.armR]){add(2.9,vol(ci,body,150,170,.2,.3),tf(d,body));C.lit.slice(-3).forEach(([c2,wd,b,p,op],i)=>add(2.95+i*.01,{fill:c2,op,light:1,hot},tf(cres(d,l,wd,b,p,1e9,50),body)))}}
 add(Z.torso,vol(ci,body,50,95,dark?.2:.3,dark?.35:.12),tf(T,body));L('torso',T,body,1,o.stand?300:118);if(o.pack){add(8.2,vol(C.gear===undefined?ci:mix(ci,dark?'#4a74b4':'#46cdea',dark?.3:.5),body,110,120,.2,.3),tf(STAND.pack,body));C.lit.slice(-3).forEach(([c2,wd,b,p,op],i)=>add(8.3+i*.01,{fill:c2,op,light:1,hot},tf(cres(STAND.pack,l,wd,b,p),body)));add(8.4,{stroke:C.seam,w:sm,op:.5},tf(STAND.packS,body))}
 if(!H.over){add(Z.neck,{fill:mix(sk,C.shade,dark?.25:.1)},tf(NECK,body));if(lod<2)add(Z.neckS,{fill:C.shade,op:dark?.3:.14},tf('M-32,-66C-31,-50 -31,-40 -33,-28C-14,-16 14,-16 33,-28C31,-40 31,-50 32,-66Z',body));
  for(const x of W.x||[]){add(Z.coll,{fill:c2},tf(x,body));L('coll',x,body,.7,52)}
  if(lod<2){add(Z.seam,{stroke:C.seam,w:sm*.8,op:dark?.4:.28},tf(o.stand?STAND.seam:W.s,body))}
  add(Z.skin,vol(sk,head,-100,55,dark?.14:.25,dark?.3:.14),tf(SKULL,head));
  if(H.ear){add(Z.ear,{fill:mix(sk,C.shade,.08)},tf(EAR+EARL,head));if(lod<1)add(Z.ear+.1,{stroke:C.shade,w:sm*.8,op:.4},tf(EARI,head));for(const e of[EAR,EARL])C.lit.slice(lod?-1:-2).forEach(([c,wd,b,p,op],i)=>add(Z.earL+i*.1,{fill:c,op:op*.8,light:1,hot},tf(cres(e,l,wd,b,p,1e9,24),head)))}}
 const cl=H.over?pick(C.cloth):c2,tone={tie:C.tie,cloth:cl,cloth2:mix(ci,dark?'#6ea8ff':'#2f3aa8',dark?.22:.2),hair:hr,gear:C.gear};
 const many=H.h.length>6;
 if(H.fr&&lod<2)add(Z.hair-.1,{stroke:hr,w:sm*1.1,op:1},tf(H.fr,head));
 H.h.forEach((h,i)=>add(Z.hair+(i&&!many?.05:0),H.fade?{fill:[mix(hr,dark?'#4f86d8':'#ffffff',dark?.2:.1),mix(hr,sk,.05),mix(sk,hr,.56)],vec:[...head(0,-172),...head(0,-54)]}:i&&many?{fill:hr}:vol(hr,head,i?-40:-112,64,dark?.26:.3,dark?.2:.22),tf(h,head)));
 if(H.s&&lod<2){add(Z.strand,{stroke:mix(hr,C.strand,dark?.55:.36),w:(H.curl?1:.75)*sm,op:dark?.5:.5,light:.5},tf(H.s,head));add(Z.strand+.1,{stroke:C.lit[2][0],w:(H.curl?1:.8)*sm,op:H.curl?(dark?.4:.36):dark?.55:.5,light:1,hot},tf(H.s2||sheen(H.s,r,.2,.62,lod?.34:.5),head));if(!H.curl)add(Z.strand+.2,{stroke:dark?'#04060a':C.shade,w:1.1*sm,op:dark?.5:.3},tf(sheen(H.s,r,.45,.98,.4),head))}
 if(H.s3&&lod<2)add(Z.strand,{stroke:hr,w:.8*sm,op:.42},tf(H.s3,head));
 H.h.forEach((h,i)=>{if(many&&i&&lod>0||H.bald)return;L('hair',h,head,H.curl?.8:1,many&&i?1e9:-10)});
 if(H.fr&&lod<2)add(Z.hairL+.4,{stroke:C.lit[2][0],w:sm*.7,op:dark?.75:.5,light:1,hot},tf(H.fr,head));
 if(H.part&&lod<2)add(Z.part,{stroke:mix(sk,hr,.45),w:1.3*sm,op:.8},tf(H.part,head));
 if(H.g&&lod<1)add(Z.loose,{stroke:hr,w:.45*sm,op:.6},tf(H.g,head));
 const hm=H.over?body:head;
 (H.x||[]).forEach(([p,q],i)=>add(Z.x+i*.01,q==='cloth'?vol(tone[q],hm,-130,70,dark?.22:.35,dark?.3:.12):{fill:tone[q]},tf(p,hm)));
 if(H.xs&&lod<2)add(Z.xs,{stroke:C.seam,w:sm*.85,op:dark?.5:.3},tf(H.xs,hm));
 for(const p of H.rim||[])L('x',p,hm,H.rs||1,H.over?110:1e9);
 if(H.bald)L('x',SKULL,head,.7,-54);
 if(lod<1&&H.h.length&&!H.rim&&!H.curl){let g='';for(let i=0;i<6;i++){const a=-2.4+r()*1.7,R=57,x=Math.cos(a)*R*.9,y=-115+Math.sin(a)*(R+1),q=Math.sign(x);g+=ln([x*.92,y+3],[x*.98,y],[x+q*3,y-.5],[x+q*(5+r()*3),y+3+r()*3])}add(Z.loose+.1,{stroke:dark?'#86c2ff':hr,w:.45*sm,op:dark?.45:.4,light:1},tf(g,head))}
 // a raised hand
 for(const f of o.hand===2?[-1,1]:o.hand?[o.hand]:[]){const q=M(k,o.x,o.y,{flip:f}),hx=128+r()*10,hy=-128-r()*26,rt=-6+r()*10,sc=1.06;const mv=(u,v)=>{const c=Math.cos(rt*Math.PI/180),n=Math.sin(rt*Math.PI/180);u*=sc;v*=sc;return q(hx+u*c-v*n,hy+u*n+v*c)};
  const slv=`M88,120C96,60 ${hx-34},0 ${hx-21},${hy+58}L${hx+21},${hy+56}C${hx+32},0 ${hx+34},60 ${hx+20},140Z`,wr=caps(hx,hy+64,hx,hy,16,14);
  const lf=[l[0]*f,l[1]];const LL=(z,d,m,cut)=>{if(!dark)add(z-.01,{fill:C.shade,op:.12},tf(cres(d,[-lf[0],-lf[1]],14,.05,1.2,cut),m));C.lit.slice(1).forEach(([c,wd,b,p,op],i)=>add(z+i*.01,{fill:c,op,light:1,hot},tf(cres(d,lf,wd,b,p,cut,40),m)))};
  add(30,{fill:mix(sk,C.shade,.06)},tf(wr,q));LL(30.2,wr,q);
  const Q=r()<.72?HAND.open:HAND.one,n=Q.d.length-1;Q.d.forEach((h,i)=>{add(30.4+i*.1,{fill:i===n?sk:mix(sk,C.shade,dark?.1:.05)},tf(h,mv));if(i<n)LL(30.45+i*.1,h,mv)});
  add(30.96,{stroke:C.lit.at(-1)[0],w:sm*1.3,op:dark?.8:.7,light:1,hot},tf(EDGE[lf[0]<0?0:1],mv));
  add(31,{fill:mix(sk,dark?'#9cc4f4':'#ffffff',dark?.22:.55),op:.9},tf(Q.f.slice(lod>1?1:0).map(nail).join(''),mv));
  if(lod<2){add(31.05,{stroke:C.shade,w:sm*.7,op:dark?.42:.22},tf(knuckles(Q)+creases(Q),mv));add(31.06,{stroke:C.shade,w:sm*.7,op:dark?.16:.07},tf(tendons(Q),mv))}
  add(31.2,vol(ci,body,20,110,dark?.24:.3,dark?.3:.1),tf(slv,q));LL(31.3,slv,q,110);const cf=ln([hx-24,hy+66],[hx-10,hy+72],[hx+10,hy+72],[hx+24,hy+64]);add(31.5,{stroke:C.seam,w:sm,op:.45},tf(cf,q))}}
// ---- the room: six audiences between five aisles, the same blocks as the live site
export const WHO=['skin','home','family','gym','side','global'];
// which group a seat belongs to: near the centre aisle, further out, or at the edge
const groupAt=th=>{const a=Math.abs(th),z=a<.17?0:a<.36?1:2;return th<0?2-z:3+z};
const ROOM={x0:0,x1:1440,cx:720,ly:340,hw:.11,Dc:8.4,f:764,yh:498,pitch:2.76,W:1440,H:1000,edge:[-.8,-.53,-.27,0,.27,.53,.8],aw:2.7,floor:6.2,rows:[
 {R:7.4,h:5.4,lod:0},{R:7.04,h:5.75,lod:0},{R:6.66,h:6.1,lod:1},{R:6.27,h:6.45,lod:1},{R:5.87,h:6.8,lod:2},{R:5.46,h:7.15,lod:2},{R:5.04,h:7.5,lod:2}]};
const CAST=[['waves','curls','bun','crop','afro','bob','swept','phones','braids','fade'],['crop','lowbun','cap','long','curls','fade','hijab','pony','beanie','turban','bob','waves'],['bob','afro','turban','swept','lowbun','crop','bun','bald','waves','cap','phones','long','fade','braids','curls'],['crop','bob','bun','afro','swept','long','cap','pony','fade','curls','hijab','phones','waves','lowbun','turban','braids','beanie','locs']];
const WEARS=['tee','shirt','hood','turtle','blazer','tee','hood','shirt'];
export const proj=(G,R,th,h)=>{const d=G.Dc-R*Math.cos(th),s=G.f*G.hw/d;return{x:G.cx+G.f*R*Math.sin(th)/d,y:G.yh+h*s,s,d}};
export const toLight=(G,x,y)=>{const a=(G.cx-x)*.9,b=G.ly-y,q=Math.hypot(a,b)||1;return[a/q,b/q]};
// everyone's seat, look and place, no drawing yet: the same list feeds Figma and the playable version
export function plan(o={}){const G=Object.assign({},ROOM,o),r=RND(G.seed||11),P=[];G.rows.forEach((q,i)=>{const hf=.5*G.aw*G.hw/q.R;let a=0,last='';
 for(let b=0;b<6;b++){const e0=G.edge[b],e1=G.edge[b+1],l=b===0?e0:e0+hf,u=b===5?e1:e1-hf,n=Math.max(1,Math.floor((u-l)*q.R/(G.pitch*G.hw)));for(let j=0;j<n;j++){const st=(u-l)/n,th=l+(j+.5)*st,p=proj(G,q.R,th,q.h);const v=[r(),r(),r(),r(),r(),r(),r()];const own=p.x>=-p.s*1.7&&p.x<=G.W+p.s*1.7;if(!own&&(p.x<G.x0-p.s*1.7||p.x>G.x1+p.s*1.7||Math.cos(th)<q.R/G.Dc))continue;
  const e=proj(G,q.R,th+.01,q.h),c=proj(G,q.R,th-.01,q.h),sl=clamp((e.y-c.y)/(e.x-c.x),-.34,.34),list=CAST[Math.min(i,3)];let t=list[(own?a*(i>2?5:1)+i*3:Math.floor(v[5]*97))%list.length];if(own){if(t===last)t=list[(a+7)%list.length];last=t}
  P.push({row:i,block:b,grp:groupAt(th),who:WHO[groupAt(th)],seat:j,x:p.x,y:p.y,s:p.s,th,sl,lod:q.lod,t,wr:WEARS[Math.floor(v[0]*8)],seed:Math.floor(v[1]*1e9),tilt:(v[2]-.5)*9+clamp(-Math.sin(th)*6,-6,6),turn:-Math.sin(th)*4+(v[3]-.5)*2,dy:(v[4]-.5)*10,grow:.96+v[5]*.08,luck:v[6],empty:v[6]>.955,aisle:(j===0&&b>0)||(j===n-1&&b<5),n:a,own});if(own)a++}}
 const row=P.filter(p=>p.row===i),f=row.findIndex(p=>p.own);row.forEach((p,j)=>{p.n=j-f})});return{G,P}}
export const bag=()=>{const O={};return{add:(z,s,d)=>{if(!d)return;const k=z.toFixed(2)+JSON.stringify(s);(O[k]=O[k]||{z,s,d:''}).d+=d},out:()=>Object.values(O).sort((a,b)=>a.z-b.z)}};
export const drawPerson=(mode,G,p,e={})=>{const B=bag(),k=p.s/100;people(mode,B.add,{t:p.t,wr:p.wr,x:p.x,y:p.y+(p.dy-(e.up||0))*k,k:k*p.grow,l:toLight(G,p.x,p.y),seed:p.seed,lod:p.lod,shear:p.stand?0:p.sl,tilt:p.tilt+(e.tilt||0),turn:p.turn,hand:e.hand||0,hot:e.hot?1:0,stand:p.stand,pack:p.pack});return B.out()};
export const drawSeats=(mode,G,ps)=>{const B=bag();ps.forEach(p=>seat(mode,B.add,M(p.s/100,p.x,p.y,{shear:p.sl,sx:Math.max(.62,Math.cos(p.th*1.05))}),p.s/100,toLight(G,p.x,p.y),p.lod,p,p.row));return B.out()};
// the walk-in: people step into the shot from behind us, go down the nearest aisle and along the row to their own seat, faster and faster
export const hOf=R=>5.4+(7.4-R)/2.36*2.1;
export function arrivals(G,P){const L=P.filter(p=>!p.empty).map(p=>({p,k:-p.row*.55+p.luck*3.2})).sort((a,b)=>a.k-b.k);L.forEach(({p},i)=>{const u=i/L.length,A=p.block>0?G.edge[p.block]:-9,B=p.block<5?G.edge[p.block+1]:9;p.via=Math.abs(p.th-A)<Math.abs(p.th-B)?A:B;p.go=3.4*Math.pow(u,.62);const q=G.rows[p.row].R;p.from=Math.min(7.55,q+1.5);p.d1=p.from-q;p.d2=q*Math.abs(p.th-p.via);p.dur=(p.d1+p.d2)/(1.05*(.85+.3*p.luck));p.end=p.go+p.dur});return Math.max(...L.map(o=>o.p.end))+.7}
// the floor: one tread a row, a strip of light along its front edge
export function floorOf(mode,G){const dark=mode==='dark',B=bag(),pt=p=>R1(p.x)+','+R1(p.y);const rows=[...G.rows.map(q=>({R:q.R,h:q.h})),{R:4.62,h:7.85}],hf=.5*(G.aw+.5)*G.hw;
 for(let a=1;a<6;a++){const th=G.edge[a],c=(R,h,s)=>proj(G,R,th+s*hf/R,h+G.floor);B.add(0,{carpet:1},'M'+pt(c(7.6,rows[0].h,-1))+'L'+pt(c(7.6,rows[0].h,1))+'L'+pt(c(a===3?1.6:3.6,8.2,1))+'L'+pt(c(a===3?1.6:3.6,8.2,-1))+'Z');
  rows.forEach((q,i)=>{if(!i)return;const R=q.R+.2,h=rows[i-1].h+G.floor,L=proj(G,R,th-hf*.98/R,h),Q=proj(G,R,th+hf*.98/R,h),k=L.s/100;if(L.y>G.H+60||Q.x<G.x0||L.x>G.x1)return;const mx=(u,v)=>R1(lerp(L.x,Q.x,u))+','+R1(lerp(L.y,Q.y,u)+v*k);
   B.add(1,{fill:dark?'#05070b':'#7fa3ee',op:dark?.7:.55},'M'+mx(0,2)+'L'+mx(1,2)+'L'+mx(1,22)+'L'+mx(0,22)+'Z');B.add(2,{fill:dark?'#a9dcff':'#ffffff',op:1},'M'+mx(.06,-7)+'L'+mx(.94,-7)+'L'+mx(.94,1)+'L'+mx(.06,1)+'Z')})}
 return B.out()}
const SEATC={dark:{f:['#161c28','#0a0d13'],in:['#1b2231','#0c1018'],roll:'#1b2a45',arm:'#11151e',seam:'#3a4a66',lit:[['#2f7df2',16,.0,1.4,.12],['#3f8cff',7,0,1.3,.24],['#86c2ff',3,.05,1.2,.5],['#eef6ff',1.4,.05,1.2,.9]]},
 light:{f:['#cfdafd','#aabcf8'],in:['#dbe4fe','#b9c8fa'],roll:'#e6ecff',arm:'#e4eafe',seam:'#8ea3ee',lit:[['#ffffff',14,0,1.4,.2],['#ffffff',6,0,1.3,.3],['#ffffff',2,.05,1.2,.95]]}};
function seat(mode,add,m,k,l,lod,p,row){const C=SEATC[mode],n=lod>1?-2:-4,ends=p.seat===0&&p.block>0?[ARM,ARM.replace(/(-?[\d.]+),/g,(_,a)=>(-a)+',')]:[ARM];setPx(k);
 if(lod<2){add(-.5,{fill:C.roll},tf(ROLL,m));C.lit.slice(-2).forEach(([c,w,b,pw,op],i)=>add(-.4+i*.01,{fill:c,op:op*.9,light:1},tf(cres(ROLL,[l[0]*.5,l[1]],w,b,pw,110),m)))}
 for(const A of ends){add(0,{fill:C.arm},tf(A,m));if(lod<2)C.lit.slice(-1).forEach(([c,w,b,pw,op],i)=>add(.1+i*.01,{fill:c,op:op*.8,light:1},tf(cres(A,[l[0]*.4,-1],w,b,pw,150),m)))}
 add(1,{fill:C.f,grad:'row'},tf(SEAT,m));C.lit.slice(n).forEach(([c,w,b,pw,op],i)=>add(1.2+i*.01,{fill:c,op,light:1},tf(cres(SEAT,[l[0]*.5,l[1]],w,b,pw,130),m)));
 if(lod<2){add(1.4,{fill:C.in,grad:'row'},tf(SEATI,m));C.lit.slice(-1).forEach(([c,w,b,pw,op],i)=>add(1.5+i*.01,{fill:c,op:op*.35,light:1},tf(cres(SEATI,[l[0]*.5,l[1]],w,b,pw,130),m)));
  let s='';for(const x of[-60,-20,20,60])s+=ln([x,62+Math.abs(x)*.05],[x*1.02,200],[x*1.03,400],[x*1.03,590]);add(1.6,{stroke:C.seam,w:k*1.6,op:mode==='dark'?.5:.4},tf(s,m));
  add(1.7,{fill:mode==='dark'?'#2a3650':'#f8faff'},tf('M-13,82C-13,79 -11,77 -8,77L8,77C11,77 13,79 13,82L13,90C13,93 11,95 8,95L-8,95C-11,95 -13,93 -13,90Z',m));if(lod<1){const n=''+(p.n+8);let d='';[...n].forEach((c,i)=>{const X=n.length>1?-7.5+i*9:-3;d+=DIG[+c].replace(/(-?[\d.]+),(-?[\d.]+)/g,(_,a,b)=>R1(X+a*1)+','+R1(81+b*1))});add(1.8,{stroke:mode==='dark'?'#8fb6e8':'#5468cf',w:k*1.5,op:.9},tf(d,m))}}}

// the light on everything comes from the box: strong next to it, gone at the edges
export const LIGHTS=[[0,1],[.34,.92],[.6,.5],[.85,.18],[1,.05]];
