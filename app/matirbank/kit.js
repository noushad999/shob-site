// kit.js: what every app in this set shares. Nothing here talks to the internet.
const Kit=(()=>{
const P=window.Phone,K=document.documentElement.dataset.key||'app';
const get=(k,d)=>{try{const v=localStorage.getItem(K+'.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(K+'.'+k,JSON.stringify(v))}catch(e){}};
const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const day=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);          // whole days, by the phone's own clock
const bn=n=>String(n).replace(/\d/g,c=>'০১২৩৪৫৬৭৮৯'[c]);
let lang=get('lang','bn');const L=(b,e)=>lang==='bn'?b:e,num=n=>lang==='bn'?bn(n):String(n);
const poss=n=>{n=String(n).trim();const c=n.slice(-1);return/[া-ৌ]/.test(c)||/[অআঈঊঋএঐওঔ]/.test(c)?n+'র':/[ইউ]/.test(c)?n+'য়ের':n+'ের'};      // whose: মিঠুর, পলাশের, ভাইয়ের
const MON=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],ME='January February March April May June July August September October November December'.split(' ');
const date=(d=new Date())=>num(d.getDate())+' '+(lang==='bn'?MON:ME)[d.getMonth()];
let quiet=get('quiet',false),still=get('still',false);
const buzz=(p,s=120)=>{if(still)return;try{P?P.buzz(String(p),s):navigator.vibrate&&navigator.vibrate(String(p).split(',').map(Number))}catch(e){}};
// a streak: days in a row on which something was finished
const streak={read(k='s'){const s=get('streak.'+k,{last:0,n:0,best:0}),t=day();return{n:s.last>=t-1?s.n:0,best:s.best,done:s.last===t}},
 mark(k='s'){const s=get('streak.'+k,{last:0,n:0,best:0}),t=day();if(s.last!==t){s.n=s.last===t-1?s.n+1:1;s.last=t;s.best=Math.max(s.best,s.n);set('streak.'+k,s)}return s.n}};
async function share(words,canvas){
 if(P&&P.share){P.share(words,canvas?canvas.toDataURL('image/png'):'');return}
 try{if(canvas&&navigator.canShare){const b=await new Promise(r=>canvas.toBlob(r,'image/png')),f=new File([b],K+'.png',{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],text:words});return}}
  if(navigator.share){await navigator.share({text:words});return}}catch(e){if(e.name==='AbortError')return}
 if(canvas){const a=document.createElement('a');a.download=K+'.png';a.href=canvas.toDataURL('image/png');a.click()}
 try{await navigator.clipboard.writeText(words)}catch(e){}}
// sound, all of it made here
let A=null,out=null,wet=null;
function audio(){if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C({latencyHint:'interactive'});const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;out=A.createGain();out.gain.value=quiet?0:.9;out.connect(c);c.connect(A.destination);
  const n=A.sampleRate*1.7|0,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}wet=A.createConvolver();wet.buffer=b;const g=A.createGain();g.gain.value=.5;wet.connect(g);g.connect(out)}
 if(A.state==='suspended')A.resume();return A}
let NB=null;const noiseBuf=()=>{if(!NB){const n=A.sampleRate*2;NB=A.createBuffer(1,n,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return NB};
const snd={
 on:()=>audio(),get ctx(){return A},get out(){return out},get wet(){return wet},
 tone(f,t=.2,o={}){if(!audio()||quiet)return;const n=A.currentTime+(o.at||0),s=A.createOscillator(),g=A.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(f,n);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,n+(o.glide||t));g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(o.v||.2,n+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(g);g.connect(o.wet?wet:out);if(o.wet)g.connect(out);s.start(n);s.stop(n+t+.05)},
 hiss(t=.2,o={}){if(!audio()||quiet)return;const n=A.currentTime+(o.at||0),s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseBuf();s.loop=true;f.type=o.type||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f||1800,n);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(o.v||.2,n+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(f);f.connect(g);g.connect(o.wet?wet:out);if(o.wet)g.connect(out);s.start(n,Math.random()*1.5);s.stop(n+t+.05)},
 bed(o={}){if(!audio())return null;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseBuf();s.loop=true;f.type=o.type||'lowpass';f.frequency.value=o.f||500;f.Q.value=o.q||.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(out);s.start(0,Math.random());return{f:f.frequency,g:g.gain,to(v,fr,t=.15){const n=A.currentTime;g.gain.setTargetAtTime(quiet?0:v,n,t);if(fr)f.frequency.setTargetAtTime(fr,n,t)},stop(){try{s.stop()}catch(e){}}}}};
const mute=v=>{quiet=v;set('quiet',v);if(out)out.gain.value=v?0:.9},hush=v=>{still=v;set('still',v)};
addEventListener('pointerdown',()=>audio(),{capture:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
return{get,set,rng,day,bn,num,L,date,poss,buzz,streak,share,snd,mute,hush,get lang(){return lang},set lang(v){lang=v;set('lang',v)},get quiet(){return quiet},get still(){return still},phone:P,
 save:(id,at,every,t,b)=>P&&P.remind(id,at,every,t,b),
 get apk(){return P?'':`<a href="../${K}.apk" download><span>${L('অ্যান্ড্রয়েড অ্যাপ নামাও','Get the Android app')}</span><em>APK</em></a>`}}})();
