// rules.js: the board, the moves and the thinking of sholo guti. 37 points; side 1 starts at the bottom, side 2 at the top.
(function(G){
const P=[],id={},key=(x,y)=>x+','+y,add=(x,y)=>{id[key(x,y)]=P.length;P.push([x,y])};
for(const x of[0,2,4])add(x,-2);for(const x of[1,2,3])add(x,-1);for(let y=0;y<5;y++)for(let x=0;x<5;x++)add(x,y);for(const x of[1,2,3])add(x,5);for(const x of[0,2,4])add(x,6);
const at=(x,y)=>{const i=id[key(x,y)];return i===undefined?-1:i},N=P.length,LINES=[];                                 // every straight line of the board, as rows of points
for(let y=0;y<5;y++)LINES.push([0,1,2,3,4].map(x=>[x,y]));for(let x=0;x<5;x++)LINES.push(x===2?[-2,-1,0,1,2,3,4,5,6].map(y=>[2,y]):[0,1,2,3,4].map(y=>[x,y]));
LINES.push([[0,-2],[1,-1],[2,0],[3,1],[4,2]],[[4,-2],[3,-1],[2,0],[1,1],[0,2]],[[0,2],[1,3],[2,4],[3,5],[4,6]],[[4,2],[3,3],[2,4],[1,5],[0,6]],[[0,0],[1,1],[2,2],[3,3],[4,4]],[[4,0],[3,1],[2,2],[1,3],[0,4]],[[1,-1],[2,-1],[3,-1]],[[0,-2],[2,-2],[4,-2]],[[1,5],[2,5],[3,5]],[[0,6],[2,6],[4,6]]);
const STEP=[...Array(N)].map(()=>[]),JUMP=[...Array(N)].map(()=>[]);                                                   // STEP[a]=[b..]  JUMP[a]=[[over,to]..]
for(const l of LINES){const q=l.map(([x,y])=>at(x,y));for(let i=0;i<q.length;i++){if(i+1<q.length){STEP[q[i]].push(q[i+1]);STEP[q[i+1]].push(q[i])}if(i+2<q.length){JUMP[q[i]].push([q[i+1],q[i+2]]);JUMP[q[i+2]].push([q[i+1],q[i]])}}}
const start=()=>{const b=new Int8Array(N);for(let i=0;i<N;i++){const y=P[i][1];b[i]=y<2?2:y>2?1:0}return b};
// a move: [from,to] or [from,over,to,over,to...] ; eats = every second one after the first
const caps=(b,a,s)=>{const o=[];for(const[v,t]of JUMP[a])if(b[t]===0&&b[v]===3-s)o.push([v,t]);return o},steps=(b,a)=>STEP[a].filter(t=>b[t]===0);
function chains(b,a,s){const out=[];const go=(p,m)=>{const c=caps(b,p,s);for(const[v,t]of c){const e=b[v];b[v]=0;b[p]=0;b[t]=s;const q=[...m,v,t];out.push(q);if(q.length<17)go(t,q);b[t]=0;b[p]=s;b[v]=e}};go(a,[a]);return out}
function whole(b,m){const g=play(b,m),e=m[m.length-1],c=caps(b,e,b[e]).length;undo(b,m,g);return!c}
function moves(b,s,must){const J=[],S=[];for(let i=0;i<N;i++)if(b[i]===s){for(const c of chains(b,i,s))if(!must||whole(b,c))J.push(c);for(const t of steps(b,i))S.push([i,t])}return must&&J.length?J:J.concat(S)}
const isCap=m=>m.length>2;function play(b,m){const s=b[m[0]];b[m[0]]=0;const g=[];if(m.length===2)b[m[1]]=s;else{for(let i=1;i<m.length;i+=2){g.push(m[i],b[m[i]]);b[m[i]]=0}b[m[m.length-1]]=s}return g}
function undo(b,m,g){const e=m[m.length-1],s=b[e];b[e]=0;for(let i=0;i<g.length;i+=2)b[g[i]]=g[i+1];b[m[0]]=s}
const count=(b,s)=>{let n=0;for(let i=0;i<N;i++)n+=b[i]===s;return n},CEN=P.map(([x,y])=>10-Math.abs(x-2)*2-Math.abs(y-2)*1.6);
function score(b,s){let v=0;for(let i=0;i<N;i++){const p=b[i];if(!p)continue;const k=p===s?1:-1;v+=k*(100+CEN[i]*.5+(p===1?6-P[i][1]:P[i][1]+2)*.6)}return v}
// thinking: look ahead, always finishing captures, until the time or the depth runs out
const Z=[1,2].map(()=>[...Array(N)].map(()=>[Math.random()*2**31|0,Math.random()*2**31|0]));
function think(b,s,o={}){b=Int8Array.from(b);const end=Date.now()+(o.ms||250),must=!!o.must,T=new Map;let stop=false,nodes=0;const hash=t=>{let a=t===1?0x5bd1e995:0,c=must?7:0;for(let i=0;i<N;i++)if(b[i]){a^=Z[b[i]-1][i][0];c^=Z[b[i]-1][i][1]}return a*2097152+(c&2097151)};
 const order=(M,h)=>{for(const m of M)m.v=(m.length>2?m.length*50:0)+(h&&m.length===h.length&&m.every((x,i)=>x===h[i])?9999:0);return M.sort((a,c)=>c.v-a.v)};
 function dive(t,A,B,d,ply){if((++nodes&511)===0&&Date.now()>end)stop=true;if(stop)return 0;let best=score(b,t);if(best>=B||d<=0)return best;if(best>A)A=best;for(let i=0;i<N;i++)if(b[i]===t)for(const m of chains(b,i,t)){const g=play(b,m),v=-dive(3-t,-B,-A,d-1,ply+1);undo(b,m,g);if(stop)return 0;if(v>best){best=v;if(v>A)A=v;if(A>=B)return best}}return best}
 function seek(t,A,B,d,ply){if((++nodes&511)===0&&Date.now()>end)stop=true;if(stop)return 0;if(d<=0)return dive(t,A,B,6,ply);const k=hash(t),q=T.get(k),a0=A;if(q&&q.d>=d){if(q.f===0)return q.v;if(q.f===1&&q.v>=B)return q.v;if(q.f===2&&q.v<=A)return q.v}const M=order(moves(b,t,must),q&&q.m);if(!M.length)return-90000+ply;let best=-1e9,bm=null;for(const m of M){const g=play(b,m),v=-seek(3-t,-B,-A,d-1,ply+1);undo(b,m,g);if(stop)return 0;if(v>best){best=v;bm=m;if(v>A)A=v;if(A>=B)break}}if(T.size<250000)T.set(k,{d,v:best,m:bm,f:best<=a0?2:best>=B?1:0});return best}
 let R=moves(b,s,must).map(m=>({m,v:0}));if(!R.length)return null;let deep=0;for(let d=1;d<=(o.depth||30)&&!stop&&R.length>1;d++){const r=[];let A=-1e9;for(const x of R){const g=play(b,x.m),v=-seek(3-s,-1e9,o.wide?1e9:-A+(o.slack||0),d-1,1);undo(b,x.m,g);if(stop)break;r.push({m:x.m,v});if(v>A)A=v}if(!stop||r.length===R.length){r.sort((a,c)=>c.v-a.v);R=r;deep=d;if(Math.abs(R[0].v)>80000)break}else if(r.length){r.sort((a,c)=>c.v-a.v);if(r[0].m===R[0].m||r[0].v>=R[0].v){const seen=new Set(r.map(x=>x.m));R=[...r,...R.filter(x=>!seen.has(x.m))]}}}
 return{list:R,best:R[0],depth:deep,nodes}}
// how well a rival plays: sees = how many turns ahead, slip = how often it takes a lesser move
function choose(b,s,lv,o={}){const r=think(b,s,{ms:lv.ms||200,depth:lv.sees,must:o.must,slack:lv.slip?160:4});if(!r)return null;const rnd=o.rnd||Math.random;if(lv.slip&&rnd()<lv.slip){const near=r.list.filter(x=>x.v>r.best.v-(lv.drop||130)),c=near[Math.floor(rnd()*Math.min(near.length,lv.wide||6))];return c.m}const top=r.list.filter(x=>x.v>r.best.v-3);return top[Math.floor(rnd()*top.length)].m}
G.Rules={P,N,STEP,JUMP,LINES,start,caps,steps,chains,moves,play,undo,count,score,think,choose,isCap,at};
})(typeof window!=='undefined'?window:globalThis);
