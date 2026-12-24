// sim.js: the sky. Kites, their lines, who crosses whom and who gets cut. No drawing in here, so it can be tested on its own.
(G=>{
const T=Math.PI*2,cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a%=T;return a>Math.PI?a-T:a<-Math.PI?a+T:a},W=150,LOW=52,TOP=292,N=13;
const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
class Kite{constructor(o){Object.assign(this,{x:0,y:120,vx:0,vy:0,a:0,w:0,hold:false,want:null,ax:0,ay:0,wear:0,sharp:1,tough:1,speed:46,turn:5.2,free:0,dead:false,pts:new Float32Array(N*2),flap:0,ph:0,slack:0},o)}
 line(wind){const p=this.pts,mx=(this.ax+this.x)/2+wind*this.slack*.9,my=(this.ay+this.y)/2-(4+16*this.slack);for(let i=0;i<N;i++){const t=i/(N-1),q=1-t;p[i*2]=q*q*this.ax+2*q*t*mx+t*t*this.x;p[i*2+1]=q*q*this.ay+2*q*t*my+t*t*this.y}}}
function fly(k,dt,wx,wy,t){
 k.slack+=((k.hold?0:1)-k.slack)*Math.min(1,dt*(k.hold?9:3.5));
 if(k.hold&&k.want!=null){const d=wrap(k.want-k.a);k.w+=(cl(d*9,-k.turn,k.turn)-k.w)*Math.min(1,dt*11)}
 else k.w+=((k.hold?0:-Math.sin(k.a)*2.6+Math.sin(t*2.3+k.ph)*.55)-k.w)*Math.min(1,dt*3.4);
 k.a=wrap(k.a+k.w*dt);const s=Math.sin(k.a),c=Math.cos(k.a),h=k.hold,q=Math.min(1,dt*(h?3.6:1.5));
 let tx=s*(h?k.speed:5)+wx*(h?.3:1),ty=c*(h?k.speed:3)+wy-(h?0:6.5);
 if(k.x>W-14)tx-=(k.x-W+14)*3;if(k.x<14-W)tx-=(k.x+W-14)*3;if(k.y<LOW)ty+=(LOW-k.y)*3.2;if(k.y>TOP)ty-=(k.y-TOP)*3.2;
 k.vx+=(tx-k.vx)*q;k.vy+=(ty-k.vy)*q;k.x+=k.vx*dt;k.y+=k.vy*dt;k.flap=Math.min(1,Math.hypot(k.vx-wx,k.vy)/50)}
// where two lines meet, if they do: [x, y, how far up a, how far up b]
function meet(a,b){const p=a.pts,q=b.pts;let hit=null;for(let i=0;i<N-1;i++){const x1=p[i*2],y1=p[i*2+1],x2=p[i*2+2],y2=p[i*2+3],lo=Math.min(x1,x2)-.01,hi=Math.max(x1,x2)+.01;for(let j=0;j<N-1;j++){const x3=q[j*2],x4=q[j*2+2];if((x3<lo&&x4<lo)||(x3>hi&&x4>hi))continue;const y3=q[j*2+1],y4=q[j*2+3],d=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3);if(Math.abs(d)<1e-6)continue;const u=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/d,v=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/d;if(u>=0&&u<=1&&v>=0&&v<=1){const y=y1+u*(y2-y1);if(y>30&&(!hit||y>hit[1]))hit=[x1+u*(x2-x1),y,(i+u)/(N-1),(j+v)/(N-1)]}}}return hit}
class Match{
 constructor(o){this.o=Object.assign({seed:1,foes:4,skill:.2,wind:6,time:90,goal:5,lives:3,sharp:1,tough:1,speed:46,turn:5.2,designs:null,endless:false,ease:1},o);this.R=rng(this.o.seed);this.t=0;this.left=this.o.time;this.cuts=0;this.loot=[];this.lives=this.o.lives;this.score=0;this.combo=0;this.last=-99;this.yards=0;this.best=0;this.perfect=0;this.over=null;this.ev=[];this.foes=[];this.loose=[];this.duel=null;this.gone=0;this.launch();for(let i=0;i<this.o.foes;i++)this.foe(i,true)}
 say(k,d){this.ev.push(Object.assign({k},d))}
 launch(){const o=this.o;this.me=new Kite({x:this.me?this.me.ax:0,y:78,a:0,ay:0,sharp:o.sharp,tough:o.tough,speed:o.speed,turn:o.turn,mine:true,ph:1});this.me.ax=this.me.x;this.safe=2.6}
 foe(i,first){const R=this.R,s=this.o.skill,side=(i%2?1:-1)*(R()<.8?1:-1),ax=side*(34+R()*100),k=new Kite({ax,ay:22+R()*14,x:ax*.8+(R()-.5)*40,y:first?100+R()*150:60,sharp:.66+s*1.05+R()*.14,tough:.78+s*1.1+R()*.18,speed:34+s*13+R()*4,turn:3.4+s*2.2,ph:R()*9,id:i,mood:'roam',until:0,gx:0,gy:0,design:0,nerve:.25+s*.6+R()*.15,beat:1.2-s*.44+R()*.12,wake:first?1.5+R()*4:2+R()*3});
  k.design=this.o.designs?this.o.designs[Math.floor(R()*this.o.designs.length)]:Math.floor(R()*48);this.foes[i]=k}
 think(k,dt){const R=this.R,m=this.me,t=this.t;k.until-=dt;if(k.wake>0){k.wake-=dt;k.hold=true;k.want=k.y<110?(R()-.5)*.02:null;if(k.y>130)k.wake=0;return}
  if(this.duel&&this.duel.k===k){const d=this.duel;k.hold=d.p>.55||R()<.3;if(k.wear>.62&&R()<dt*k.nerve*1.1)k.mood='flee';if(k.mood!=='flee'){const s=Math.sign(k.x-m.x)||1;k.want=Math.atan2(s*.9,.55);return}}
  if(k.until<=0){const hunt=!m.free&&this.safe<=0&&R()<k.nerve*(this.duel?.25:1);k.mood=hunt?'hunt':'roam';k.until=hunt?2.4+R()*2.6:1.2+R()*2.4;k.gx=cl(k.ax*.55+(R()-.5)*130,-135,135);k.gy=95+R()*160}
  let gx=k.gx,gy=k.gy;if(k.mood==='hunt'){const s=Math.sign(m.x-k.ax)||1;gx=m.x+s*26;gy=cl(m.y*.86+Math.sin(t+k.ph)*14,80,270)}else if(k.mood==='flee'){gx=k.ax;gy=k.y+30;if(k.until<=0)k.until=1.6}
  const dx=gx-k.x,dy=gy-k.y,d=Math.hypot(dx,dy);k.hold=d>9||Math.sin(t*1.7+k.ph)>.2;k.want=d>9?Math.atan2(dx,dy)+Math.sin(t*3+k.ph)*.22:null}
 cut(l,w,hit){                                                                      // l loses its line to w
  l.free=.01;l.cutAt=hit;l.hold=false;l.spin=(this.R()<.5?-1:1)*(1.2+this.R()*2);if(this.duel&&(this.duel.k===l||l===this.me))this.duel=null;
  if(l===this.me){this.lives--;this.combo=0;this.gone=1.9;this.say('lost',{x:hit[0],y:hit[1],by:w.id,kite:l});this.loose.push(l);if(this.lives<=0&&!this.over)this.end(false);return}
  this.loose.push(l);const i=l.id;this.foes[i]=null;this.again=this.again||[];this.again.push([i,this.t+3.2+this.R()*2.5]);
  if(w===this.me){this.cuts++;this.combo=this.t-this.last<9?this.combo+1:1;this.last=this.t;this.best=Math.max(this.best,this.combo);const y=Math.round(Math.hypot(l.x-l.ax,l.y-l.ay)*.16)*5;this.yards+=y;this.score+=100*this.combo;this.say('cut',{x:hit[0],y:hit[1],n:this.cuts,combo:this.combo,yards:y,kite:l});if(!this.o.endless&&this.cuts>=this.o.goal&&!this.over)this.end(true)}
  else this.say('others',{x:hit[0],y:hit[1],kite:l})}
 end(win){this.over={win,at:this.t};this.say('end',{win})}
 // the tug: pressed at the moment the ring closes, it bites
 tug(){const d=this.duel;if(!d||this.over)return;const m=this.me,k=d.k,e=Math.min(Math.abs(1-d.p),d.p)*k.beat;if(d.used)return;d.used=true;
  if(e<.10){k.wear+=.56*m.sharp/k.tough;m.wear=Math.max(0,m.wear-.05);this.score+=20;this.perfect++;d.good=1;this.say('tug',{q:2,x:d.x,y:d.y})}
  else if(e<.20){k.wear+=.34*m.sharp/k.tough;m.wear+=.04;d.good=1;this.say('tug',{q:1,x:d.x,y:d.y})}
  else{k.wear+=.07;m.wear+=.22*this.o.ease*k.sharp/m.tough;this.say('tug',{q:0,x:d.x,y:d.y})}}
 step(dt,inp){                                                                      // inp: {hold, want}
  dt=Math.min(dt,.05);this.t+=dt;const R=this.R,o=this.o,t=this.t,wx=o.wind*(1+.45*Math.sin(t*.31)+.25*Math.sin(t*.83+1)),wy=.9*Math.sin(t*.6);this.wx=wx;const m=this.me;
  if(!this.over){this.left-=dt;if(this.left<=0){this.left=0;this.end(o.endless||this.cuts>=o.goal)}}
  if(this.safe>0)this.safe-=dt;
  if(m.free){if(this.gone>0&&(this.gone-=dt)<=0&&this.lives>0){this.launch();this.say('launch')}}
  else{if(inp.hold&&!m.hold)this.tug();m.hold=inp.hold;m.want=inp.want;if(this.safe>1.6&&!inp.hold){m.hold=true;m.want=0}fly(m,dt,wx,wy,t);m.ax+=(m.x-m.ax)*Math.min(1,dt*1.5);m.line(wx)}
  if(this.again)this.again=this.again.filter(([i,at])=>{if(t<at||this.over)return true;this.foe(i);return false});
  for(const k of this.foes)if(k){this.think(k,dt);fly(k,dt,wx,wy,t);k.line(wx);if(!(this.duel&&this.duel.k===k))k.wear=Math.max(0,k.wear-dt*.05)}
  // my line against theirs
  let hit=null,who=null;if(!m.free&&this.safe<=0&&!this.over)for(const k of this.foes)if(k&&k.wake<=0){const h=meet(m,k);if(h&&(!hit||(this.duel&&this.duel.k===k))){hit=h;who=k}}
  if(hit){if(!this.duel||this.duel.k!==who){this.duel={k:who,p:.12,used:false,good:0,x:hit[0],y:hit[1],since:t};this.say('cross',{x:hit[0],y:hit[1],id:who.id})}
   const d=this.duel;d.x=hit[0];d.y=hit[1];d.u=hit[2];d.v=hit[3];d.lost=0;d.p+=dt/who.beat;who.wear+=dt*.03;m.wear+=dt*(.045+.10*o.skill)*o.ease*who.sharp/m.tough;
   if(d.p>=1.17){if(!d.good)m.wear+=(.15+.30*o.skill)*o.ease*who.sharp/m.tough,this.say('bite',{x:d.x,y:d.y});d.p-=1;d.used=false;d.good=0}
   if(who.wear>=1)this.cut(who,m,hit);else if(m.wear>=1)this.cut(m,who,hit)}
  else if(this.duel){this.duel.lost=(this.duel.lost||0)+dt;if(this.duel.lost>.35){this.duel.k.wear*=.75;this.duel=null}}
  if(!this.duel)m.wear=Math.max(0,m.wear-dt*.09);
  // the others fight among themselves now and then
  if((this.tick=(this.tick||0)+1)%6===0)for(let i=0;i<this.foes.length;i++)for(let j=i+1;j<this.foes.length;j++){const a=this.foes[i],b=this.foes[j];if(!a||!b||a.wake>0||b.wake>0||(this.duel&&(this.duel.k===a||this.duel.k===b)))continue;const h=meet(a,b);if(h){a.wear+=.02*b.sharp/a.tough*(R()+.4);b.wear+=.02*a.sharp/b.tough*(R()+.4);if(a.wear>=1)this.cut(a,b,h);else if(b.wear>=1)this.cut(b,a,h)}}
  // cut kites fall like leaves; fly into one to win it
  this.loose=this.loose.filter(k=>{k.free+=dt;if(k.snag){k.snag+=dt*(m.hold?1:.35);k.x+=(m.x-3-k.x)*Math.min(1,dt*5);k.y+=(m.y-12-k.snag*5-k.y)*Math.min(1,dt*5);k.a=wrap(k.a+dt*1.4);if(m.free){k.snag=0;return true}if(k.snag>1.15){this.loot.push(k.design);this.score+=50;this.say('loot',{design:k.design,x:k.x,y:k.y});return false}return true}
   const s=Math.sin(k.free*2.1+k.ph);k.a=wrap(k.a+(k.spin*.5+s*1.6)*dt);k.vx+=(wx*1.5+s*15-k.vx)*dt*1.4;k.vy+=(-13+Math.abs(s)*9-k.vy)*dt*1.5;k.x+=k.vx*dt;k.y+=k.vy*dt;
   if(!k.mine&&!m.free&&!this.over&&k.free>.5){const dx=k.x-m.x,dy=k.y-m.y;let near=dx*dx+dy*dy<110;for(let i=N>>1;i<N&&!near;i++){const a=k.x-m.pts[i*2],b=k.y-m.pts[i*2+1];near=a*a+b*b<46}if(near){k.snag=.01;this.say('snag',{x:k.x,y:k.y})}}
   return k.y>18&&Math.abs(k.x)<W+60});
  const e=this.ev;this.ev=[];return e}}
G.Sky={Match,Kite,meet,rng,W,TOP,LOW,N};
})(typeof window==='undefined'?globalThis:window);
