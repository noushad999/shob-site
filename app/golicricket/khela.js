// khela.js: the lane, the ball and the rules. Nothing in here knows about a screen, so people play it in the app and a machine plays it in the tests.
// 1 = one metre. x to the right, y down the lane towards the bowler, z up.
const Khela=(()=>{
const HX=1.72,END=18.5,TOP=2.75,R=.034,G=9.81,CY=.95,AIR=.016,H=1/240,LOST=8.8,REACH=.09;
// what is on the walls: [side, from, to, bottom, top] and [side, where, how high, half its length, half its height, runs]
const WIN=[[-1,7.9,9,1.25,2.45],[1,10.2,11.3,1.3,2.5],[-1,13.2,14.2,1.25,2.45],[1,5.7,6.6,1.5,2.6],[-1,9.2,10.1,4.2,5.3],[1,6.6,7.6,4.2,5.3],[1,13,14,4.2,5.3],[-1,15.6,16.6,4.2,5.3]];
const NUM=[[-1,6.45,1.5,.95,.5,1],[1,8.6,1.5,1.05,.5,1],[-1,11.95,1.5,1.1,.55,2],[1,13.4,1.55,1.1,.55,2]],CLOTH=[[8.6,3.15,4.1],[15.1,3.6,4.55]],BAL=[[-1,11.2,13.6,3.35],[1,8,10.8,3.25]],ROOF={'-1':[[9.6,7.4],[14.8,6.4],[99,7.8]],'1':[[5.2,7],[11.9,6.2],[99,8.2]]};
const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,RAD=Math.PI/180;
function step(b,dt,say){
 const v=hyp(b.vx,b.vy,b.vz),k=1-AIR*v*dt,y0=b.y,z0=b.z;b.vx=b.vx*k+(b.sw||0)*dt;b.vy*=k;b.vz=b.vz*k-G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
 if(b.z<R){b.z=R;if(b.vz<-.5){const h=-b.vz;b.vz=h*b.e;b.vx=b.vx*.88+(b.sp||0);b.vy*=.88;b.sp=0;b.sw=0;b.n++;say('mati',h)}else{b.vz=0;const u=hyp(b.vx,b.vy),f=u>0?Math.max(0,1-1.9*dt/u):0;b.vx*=f;b.vy*=f;b.roll=true}}
 const s=b.x>0?1:-1;
 if(Math.abs(b.x)>HX-R&&b.vx*s>0&&b.y<END){
  if(b.z>ROOF[s].find(r=>b.y<r[0])[1]){say('chhad');return}
  const hard=Math.abs(b.vx)*1.6+hyp(b.vy,b.vz)*.35;b.x=s*(HX-R);b.vx*=-.62;b.vy*=.94;b.w++;
  const w=WIN.findIndex(q=>q[0]===s&&b.y>q[1]&&b.y<q[2]&&b.z>q[3]&&b.z<q[4]);if(w>=0&&hard>3.4){say('kach',w);return}
  const m=NUM.findIndex(q=>q[0]===s&&hyp((b.y-q[1])/q[3],(b.z-q[2])/q[4])<1.12);if(m>=0)say('ank',m);else say('deyal',hard)}
 if(b.y>END-R&&b.vy>0){if(b.z<TOP){b.y=END-R;b.vy*=-.5;b.vx*=.9;b.w++;say('sesh')}else if(b.y>END+.4){say('chhokka');return}}
 for(const c of CLOTH)if((y0-c[0])*(b.y-c[0])<0&&b.z>c[1]&&b.z<c[2]&&Math.abs(b.x)<1.5){b.vx*=.1;b.vy*=.1;b.vz*=.2;say('kapor',c)}
 for(const c of BAL)if(c[0]===s&&Math.abs(b.x)>HX-.72&&b.y>c[1]&&b.y<c[2]&&b.z>c[3]-R&&b.z<c[3]+.98){if(z0<=c[3]-R&&b.vz>0){b.z=c[3]-R;b.vz*=-.4;say('deyal',3)}else{say('baranda');return}}
 if(b.z>LOST)say('harano')}
const mute=()=>{},copy=b=>({...b});
// the bowler: v speed, x where it reaches the bat, y where it pitches, sp turn off the ground, sw drift in the air
function bowl(o){const T=(13-o.y)/o.v,P={x:.26,y:13,z:1.86,n:0,w:0,e:.66,sp:o.sp||0,sw:o.sw||0,vy:-o.v};let vz=(R-1.86+.5*G*T*T)/T,vx=(o.x-.26)*o.v/12;
 for(let i=0;i<7;i++){const b={...P,vx,vz};let pit=null,t=0;while(b.y>CY&&t<3){step(b,H,k=>{if(k==='mati'&&pit===null)pit=b.y});t+=H}vx+=(o.x-b.x)/t*.95;if(pit===null)pit=o.y<CY?o.y:o.y-.8;vz+=(pit-o.y)*.42*Math.min(1.4,12/o.v)}
 return{...P,vx,vz}}
// how far the finger went (as a part of the screen's height) -> how the ball is hit. Three wide steps a hand can find: along the ground, at the numbers, over the wall. Past them it is too much
const STEP=[[.02,0],[.07,.36],[.11,.50],[.185,.60],[.215,.77],[.37,.82],[.47,1]],pull=l=>{if(l<=STEP[0][0])return 0;for(let i=1;i<STEP.length;i++)if(l<STEP[i][0]){const a=STEP[i-1],b=STEP[i];return a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0])}return 1};
// the bat. w.a: which way the finger went, degrees from straight ahead, right is plus; w.p: how long the pull was, 0 to 1; e: seconds late (plus) or early (minus)
function strike(b,w,e,rnd,lv=0){const A=Math.abs(e)*(e>0?1.35:1)*(1+Math.min(.62,lv*.016));if(A>.135)return null;const q=A<.030?1:A<.068?1-(A-.030)/.038*.25:.75-(A-.068)/.067*.55,edge=A>.098;
 let v=(9+17*w.p)*(.54+.46*q),yaw=w.a*.42+e/.06*5,up=1+26*Math.pow(w.p,1.3)+Math.max(0,w.p-.86)*120;if(b.z<.32)up-=(.32-b.z)*30;if(b.z>.85)up+=(b.z-.85)*22;
 if(edge){yaw+=Math.sign(e||1)*(16+rnd()*46);v*=.72;up=6+rnd()*50}else{yaw+=(rnd()-.5)*(1-q)*18;up+=(rnd()-.5)*(1-q)*24}
 yaw=cl(yaw,-74,74)*RAD;up=cl(up,-9,62)*RAD;return{x:b.x,y:CY,z:Math.max(.14,b.z),vx:v*Math.cos(up)*Math.sin(yaw),vy:v*Math.cos(up)*Math.cos(yaw),vz:v*Math.sin(up),n:0,w:0,e:.62,q,edge}}
// one ball, from the bowler's hand until it is dead. F: the fielders {x,y,sp speed,rx seconds to wake,sk hands}
function dan(o,F,rnd=Math.random){
 const g={o,b:bowl(o),t:0,st:'ashe',runs:0,out:'',done:false,got:new Set,F:F.map(f=>({...f,hx:f.x,hy:f.y,tx:f.x,ty:f.y,hold:0,pose:'ready'})),q:0};let acc=0,tc=null,sw=null,ht=0,plan=0;
 g.swing=(w,at)=>{if(g.st!=='ashe'||sw)return false;sw={w,at:at===undefined?g.t:at};return true};g.aim=w=>{if(sw)sw.w=w};
 const end=(out,say)=>{if(g.done)return;g.done=true;g.out=out||'';if(out)g.runs=0;say(out?'out':'shesh',out)};
 const see=say=>(k,v)=>{const b=g.b;if(g.done)return;if(k==='ank'){if(!g.got.has(v)){g.got.add(v);g.runs+=NUM[v][5];say('run',NUM[v][5],b,v)}say('deyal',4)}else if(k==='sesh'){if(!g.got.has('s')){g.got.add('s');g.runs+=4;say('run',4,b)}say('deyal',6)}else if(k==='chhokka'){g.runs+=6;say('run',6,b);end('',say)}else if(k==='kach'){say('kach',v,b);end('kach',say)}else if(k==='baranda'||k==='chhad'||k==='harano')end(k,say);else say(k,v,b);if(k!=='mati')plan=0};
 function think(){const p=copy(g.b),W=[];for(let i=0;i<150;i++){let stop=false;for(let j=0;j<4;j++)step(p,H*1.25,k=>{if(k==='chhokka'||k==='kach'||k==='chhad'||k==='harano')stop=true});W.push([p.x,p.y,p.z]);if(stop)break}
  for(const f of g.F){let best=null,near=9e9;for(let i=0;i<W.length;i++){const[x,y,z]=W[i],t=(i+1)*H*5,d=hyp(x-f.x,y-f.y);if(z<2&&d-.34<f.sp*Math.max(0,t-Math.max(0,f.rx-(g.t-ht)))){best=[x,y];break}const c=d-f.sp*t;if(z<2.4&&c<near){near=c;f.nx=x;f.ny=y}}if(!best&&near<9e9)best=[f.nx,f.ny];if(best){f.tx=cl(best[0],-1.38,1.38);f.ty=cl(best[1],f.hy-4.5,Math.min(17.6,f.hy+4.5))}}}
 function field(say){const b=g.b,t=g.t-ht;if(plan<=0){think();plan=.12}plan-=H;for(const f of g.F){if(t<f.rx)continue;const dx=f.tx-f.x,dy=f.ty-f.y,l=hyp(dx,dy);f.go=l>.04;if(l>.02){const m=Math.min(l,f.sp*H)/l;f.x+=dx*m;f.y+=dy*m}
   const d=hyp(b.x-f.x,b.y-f.y);if(d<1.7&&b.z>1.35)f.pose='up';else if(d<1.7)f.pose='dhora';else f.pose='ready';
   if(d<.42&&b.z<2.03&&g.t>f.hold){const v=hyp(b.vx,b.vy,b.vz),easy=b.z>.3&&b.z<1.8?1:.72;if(rnd()<f.sk*easy*cl(1.32-v/25,.12,1)){f.has=true;say('dhorse',f,b);end(b.w===0&&b.n<=1?(b.n?'tip':'catch'):'',say);return}f.hold=g.t+.4;b.vx=b.vx*.3+(rnd()-.5)*3;b.vy*=-.18;b.vz=Math.abs(b.vz)*.3+rnd()*1.6;plan=0;say('fosko',f,b)}}}
 g.tick=(dt,say=mute)=>{acc+=Math.min(.1,dt);while(acc>=H&&!g.done){acc-=H;const b=g.b;g.t+=H;const S=see(say);
   if(g.st==='ashe'){step(b,H,(k,v)=>{if(k==='mati')say('tip',v,b);else if(k==='deyal')say('deyal',2)});if(b.y<=CY&&tc===null){tc=g.t;const e=sw?sw.at+REACH-tc:9,n=sw?strike(b,sw.w,e,rnd,o.lv):null;if(n){g.b=n;g.st='gelo';ht=g.t;g.q=n.q;g.e=e;say('mar',n.q,n)}else{g.e=e;say('miss',e,b)}}
    if(g.st==='ashe'&&b.y<=0&&!g.past){g.past=true;if(Math.abs(b.x)<.175&&b.z<.76)end('bold',say)}if(g.st==='ashe'&&b.y<-1.6)end('',say)}
   else{step(b,H,S);if(!g.done)field(say);const v=hyp(b.vx,b.vy,b.vz);if(!g.done&&((v<.7&&b.z<R*1.5)||g.t-ht>6||b.y<-1))end('',say)}}};
 return g}
// a day's or a match's bowling: the same seed bowls the same balls
function bowler(lv,rnd){const v=10.2+lv*.155,k=rnd(),x=(rnd()-.5)*.44,side=rnd()<.5?-1:1;if(lv>7&&k<.06+Math.min(.12,lv*.004))return{v:v*1.05,x:x*.6,y:1.15,k:'yorker'};if(lv>5&&k<.36)return{v:v*.80,x:x*.7,y:4.1+rnd()*.7,sp:side*(.5+Math.min(.9,lv*.025)),k:'ghurni'};if(lv>9&&k<.50)return{v:v*.72,x,y:3.6+rnd(),k:'dhir'};if(lv>3&&k<.64)return{v:v*1.04,x,y:6.2+rnd()*.9,k:'khato'};return{v:v*(.96+rnd()*.08),x,y:3.7+rnd()*1.6,k:'soja'}}
const PLACE=[[[-.72,9.4],[.80,14.2]],[[.74,8.2],[-.70,13.4]],[[-.05,11.2],[.95,15.6]],[[-.95,12.6],[.85,9.8]],[[.30,7.6],[-.20,15.2]]];
const fielders=(lv,k=0)=>PLACE[k%PLACE.length].slice(0,lv<3?1:2).map(([x,y],i)=>({x,y,sp:.95+lv*.022+i*.1,rx:.46-Math.min(.16,lv*.0045),sk:.46+Math.min(.40,lv*.0105)}));
// the matches: n balls, w wickets, t runs wanted
const match=i=>{const n=i<=5?6:i<=16?12:18,t=Math.max(4,Math.round(n*(.80+Math.min(1.9,i*.042))));return{i,n,w:3,t,lv:i}};
const show=(g,s=4)=>{const p=copy(g.b);let t=0,k='';while(t<s&&!k){step(p,H,q=>{if(q==='kach'||q==='chhokka'||q==='baranda'||q==='harano')k=q});t+=H}return k?[k,t]:null};
return{show,pull,HX,END,TOP,R,CY,WIN,NUM,CLOTH,BAL,REACH,step,bowl,strike,dan,bowler,fielders,match,H}})();
if(typeof module!=='undefined')module.exports=Khela;
