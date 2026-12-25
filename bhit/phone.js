/* Phones only. Loaded before everything else on a page.
   1. A phone's address bar slides away as you scroll. That is not a new screen size, so nobody hears about it, and the
      drawing is not thrown away and rebuilt in the middle of a scroll.
   2. The drawing is made at a size this phone's graphics chip can keep up with: data-s="cheap,middle,good".
   3. Add ?mapo to any address to read what this phone is and how fast the page runs on it. */
(()=>{const me=document.currentScript,d=me?me.dataset:{},touch=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<620;
if(!touch)return;const root=document.documentElement;root.classList.add('phone');
if(d.c){const y=document.createElement('style');y.textContent=`${d.c}{height:100lvh!important;bottom:auto!important}`;document.head.append(y)}
let name='',tier=0;try{const g=document.createElement('canvas').getContext('webgl');const e=g.getExtension('WEBGL_debug_renderer_info');name=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
const a=+(name.match(/Adreno[^\d]*(\d{3})/)||[])[1],m=+(name.match(/Mali-G(\d+)/)||[])[1];
if(a)tier=a>=730?2:a>=642&&a!==702&&a!==710?1:0;else if(m)tier=m>=600?(m>=700?2:1):m>=76?(m===76?1:2):m>=68&&m<=72?1:0;else if(/Immortalis|Xclipse|Apple/.test(name))tier=2;
const q=new URLSearchParams(location.search);if(q.has('tier'))tier=+q.get('tier');
const s=(d.s||'1.2,1.6,2').split(',').map(Number),real=devicePixelRatio||1,cap=Math.min(real,s[tier]||s[0]);
window.PHONE={tier,name,cap,real};
if(!q.has('shot'))try{Object.defineProperty(window,'devicePixelRatio',{get:()=>cap,configurable:true})}catch{}
let w=innerWidth;
if(d.fix!=='0'){const p=document.createElement('div');p.style.cssText='position:fixed;top:0;height:100lvh;width:0;visibility:hidden';root.append(p);let H=p.offsetHeight||innerHeight;try{Object.defineProperty(window,'innerHeight',{get:()=>H,configurable:true})}catch{}
 addEventListener('resize',e=>{if(root.clientWidth===w)return e.stopImmediatePropagation();w=root.clientWidth;H=p.offsetHeight||H})}
else addEventListener('resize',e=>{if(root.clientWidth===w&&document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))e.stopImmediatePropagation();w=root.clientWidth});
if(q.has('mapo')){const b=document.createElement('pre');b.style.cssText='position:fixed;left:6px;top:6px;z-index:99999;margin:0;padding:8px 10px;background:#000c;color:#fff;font:12px/1.5 monospace;pointer-events:none;white-space:pre-wrap;max-width:86vw';root.append(b);let n=0,t0=performance.now(),l=t0,bad=0;const f=t=>{n++;if(t-l>34)bad++;l=t;if(t-t0>1000){const c=[...document.querySelectorAll('canvas')].filter(c=>c.offsetWidth)[0];b.textContent=`${Math.round(n*1000/(t-t0))} fps, ${bad} jhatka\n${name||'?'}\ntier ${tier}, ${root.clientWidth}x${visualViewport?Math.round(visualViewport.height):innerHeight} @${real}\ncanvas ${c?c.width+'x'+c.height:'-'}`;n=bad=0;t0=t}requestAnimationFrame(f)};requestAnimationFrame(f)}
})();
