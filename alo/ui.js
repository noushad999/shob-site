'use strict';
(()=>{
const L=window.Light,h=document.getElementById('h'),t=document.getElementById('t'),S=[...document.querySelectorAll('[data-v]')],af=document.getElementById('after');let cur=-1,mine=false;
const cl=x=>{const m=Math.round(x*60);return`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`},set=x=>{h.value=x;t.textContent=cl(+h.value);h.setAttribute('aria-valuetext',cl(+h.value));L.hour=+h.value};
/* it comes to rest on an hour that was really worked out, not between two */
const snap=x=>{const q=(L.hi-L.lo)/(L.n-1);return L.lo+Math.round((x-L.lo)/q)*q};h.addEventListener('change',()=>set(snap(+h.value)));
h.addEventListener('pointerdown',()=>{mine=true;L.day(cur)});h.addEventListener('focus',()=>L.day(cur));h.oninput=()=>{mine=true;set(+h.value)};
const mv=()=>{const H=innerHeight,sm=innerWidth<=800||innerWidth/H<.86,y=H*(sm?.72:.55);let i=0;S.forEach((s,k)=>{if(s.getBoundingClientRect().top<y)i=k});if(i!==cur){cur=i;L.want=+S[i].dataset.v;set(snap(+(S[i].dataset.h||16.3)))}L.off=af.getBoundingClientRect().top<=0};
addEventListener('scroll',mv,{passive:true});addEventListener('resize',mv);mv();
/* once, if nobody has touched anything: the day goes by */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!/shot/.test(location.search))addEventListener('load',()=>setTimeout(()=>{if(mine||cur||(navigator.connection&&navigator.connection.saveData))return;L.day(0);let a=0,w=0;const go=n=>{if(mine||cur)return;if(!L.ready(0)){if(w++<900)requestAnimationFrame(go);return}a=a||n;const u=Math.min(1,(n-a)/11000),e=u<.5?2*u*u:1-2*(1-u)*(1-u);/* back to the morning, then on to the afternoon */set(16.3-8.9*Math.sin(Math.PI*e));if(u<1)requestAnimationFrame(go);else set(snap(16.3))};requestAnimationFrame(go)},1600));
})();
