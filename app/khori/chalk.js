// chalk.js: chalk on slate. The stick only leaves dust on the high spots of the stone, so every line is broken the way real chalk is.
window.Chalk=(()=>{
let G=null;const N=512,im=new Image,wait=[];im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,N,N);const d=x.getImageData(0,0,N,N).data;G=new Uint8Array(N*N);for(let i=0;i<N*N;i++)G[i]=d[i*4];wait.splice(0).forEach(f=>f())};im.src='img/grain.png';
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// one short pull of the stick from a to b, in the canvas's own pixels. r = half the width of the stick's end, k = how hard it is pressed
function pull(x,ax,ay,bx,by,r,color,k=1){if(!G)return;const L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/(r*.16))),p=Math.max(1,r*.085),cnt=Math.round(9+r*.75);x.fillStyle=color;const th=126-k*30;for(let i=0;i<n;i++){const t=(i+rnd())/n,cx=ax+(bx-ax)*t,cy=ay+(by-ay)*t;for(let j=0;j<cnt;j++){const a=rnd()*6.2832,q=Math.sqrt(rnd()),X=cx+Math.cos(a)*q*r,Y=cy+Math.sin(a)*q*r*.96,g=G[((Y/p|0)&511)*N+((X/p|0)&511)];const e=q>.80?26:0;if(g>th+e){x.globalAlpha=Math.min(1,.42+(g-th)*.011);x.fillRect((X/p|0)*p,(Y/p|0)*p,p,p)}}}x.globalAlpha=1}
// a whole line, as a list of points 0..1000
function line(x,s,ox,oy,z,r,color,k){seed=(s[0]*31+s[1]*17+7)|0||7;for(let i=2;i<s.length;i+=2)pull(x,ox+s[i-2]*z,oy+s[i-1]*z,ox+s[i]*z,oy+s[i+1]*z,r,color,k);if(s.length===2)pull(x,ox+s[0]*z,oy+s[1]*z,ox+s[0]*z+.1,oy+s[1]*z,r,color,k)}
function wipe(x,X,Y,r,a=.5){x.save();x.globalCompositeOperation='destination-out';const g=x.createRadialGradient(X,Y,r*.2,X,Y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2);x.restore()}
return{pull,line,wipe,ready:f=>G?f():wait.push(f)}})();
