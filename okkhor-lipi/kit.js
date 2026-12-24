/* Shared engine for the concepts: one canvas, one pointer, one loop. No dependencies. */
window.Kit=function(opt){opt=opt||{};
const K={},cv=document.getElementById('c'),Q=K.q=new URLSearchParams(location.search),TAU=K.TAU=Math.PI*2;
K.clamp=(v,a,b)=>v<a?a:v>b?b:v;K.lerp=(a,b,t)=>a+(b-a)*t;K.sst=(a,b,x)=>{const t=K.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
K.rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
K.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;K.cv=cv;
const gl=K.gl=opt.flat?null:cv.getContext('webgl2',{alpha:false,antialias:!!opt.aa,depth:!!opt.depth,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('shot')});
const cx=K.cx=opt.flat?cv.getContext('2d'):null;const P=K.ptr={x:-999,y:-999,px:-999,py:-999,vx:0,vy:0,down:false,on:false,ghost:false,d:0};
const auto={};let live=false,last=0,user=false,idle=0;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 uRes,uFull,uSz,uP,uV;uniform float uT,uDpr,uD;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hash1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
`;
const FHEAD=HEAD+`out vec4 o;
vec2 PX(){return vec2(gl_FragCoord.x,uFull.y-gl_FragCoord.y)/uDpr;}
vec3 fin(vec3 c){c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545))+(hash(gl_FragCoord.xy)-.5)*.008;}
vec3 raw(vec3 c){return pow(clamp(c,0.,1.),vec3(.4545))+(hash(gl_FragCoord.xy)-.5)*.008;}
`;
if(gl){gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear')}
const QV='in vec2 aQ;void main(){gl_Position=vec4(aQ,0,1);}';
K.prog=(f,v)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,HEAD+(v||QV)],[gl.FRAGMENT_SHADER,FHEAD+f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(h);console.error(e+'\n'+s.split('\n').map((l,i)=>i+1+': '+l).slice(20).join('\n').slice(0,900));throw Error(e)}gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const U=[],A={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i);U.push({n:a.name.replace('[0]',''),t:a.type,l:gl.getUniformLocation(p,a.name)})}for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){const a=gl.getActiveAttrib(p,i).name;A[a]=gl.getAttribLocation(p,a)}return{p,U,A}};
K.mesh=(verts,inst,count,mode)=>{const m={v:{},n:0,count,mode,vao:new Map()};for(const[src,div]of[[verts,0],[inst||{},1]])for(const k in src){const[sz,d]=src[k],b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,div?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);m.v[k]={sz,b,div};if(!div)m.n=d.length/sz}m.set=(k,d)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.v[k].b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)};return m};
K.QUAD=new Float32Array([-1,-1,1,-1,-1,1,1,1]);let quad;
const setU=(x,v,unit)=>{const l=x.l;switch(x.t){case gl.FLOAT:typeof v==='number'?gl.uniform1f(l,v):gl.uniform1fv(l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(l,v);break;case gl.INT:case gl.BOOL:gl.uniform1i(l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l,false,v);break;case gl.SAMPLER_2D:gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,v.t||v);gl.uniform1i(l,unit);return 1}return 0};
K.draw=(g,u={},op={})=>{const to=op.to;gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);const w=to?to.w:cv.width,h=to?to.h:cv.height;gl.viewport(0,0,w,h);if(op.clear){gl.clearColor(...op.clear);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}op.depth?gl.enable(gl.DEPTH_TEST):gl.disable(gl.DEPTH_TEST);if(op.blend){gl.enable(gl.BLEND);op.blend==='add'?gl.blendFunc(gl.ONE,gl.ONE):op.blend==='mul'?gl.blendFunc(gl.DST_COLOR,gl.ZERO):gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}else gl.disable(gl.BLEND);
 gl.useProgram(g.p);auto.uSz=[w,h];let n=0;for(const x of g.U){const v=x.n in u?u[x.n]:auto[x.n];if(v===undefined||v===null)continue;n+=setU(x,v,n)}
 const m=op.mesh||(quad=quad||K.mesh({aQ:[2,K.QUAD]}));let va=m.vao.get(g);if(!va){va=gl.createVertexArray();gl.bindVertexArray(va);for(const k in m.v)if(k in g.A){const q=m.v[k];gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.enableVertexAttribArray(g.A[k]);gl.vertexAttribPointer(g.A[k],q.sz,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(g.A[k],q.div)}m.vao.set(g,va)}gl.bindVertexArray(va);const md=m.mode??gl.TRIANGLE_STRIP;m.count!=null?gl.drawArraysInstanced(md,0,m.n,op.count??m.count):gl.drawArrays(md,0,op.count??m.n);gl.bindVertexArray(null)};
const FMT=()=>({rgba16f:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT],rg16f:[gl.RG16F,gl.RG,gl.HALF_FLOAT],r16f:[gl.R16F,gl.RED,gl.HALF_FLOAT],rgba32f:[gl.RGBA32F,gl.RGBA,gl.FLOAT],rgba8:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE]});
const one=(w,h,f,near)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const m=FMT()[f];gl.texImage2D(gl.TEXTURE_2D,0,m[0],w,h,0,m[1],m[2],null);par(near?gl.NEAREST:gl.LINEAR,near?gl.NEAREST:gl.LINEAR);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f:b,w,h}};
const par=(a,b,wrap)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,b);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,wrap||gl.CLAMP_TO_EDGE)};
K.fbo=(w,h,f='rgba16f',near)=>one(Math.max(2,Math.round(w)),Math.max(2,Math.round(h)),f,near);
K.pair=(w,h,f,near)=>{const p={r:K.fbo(w,h,f,near),w2:K.fbo(w,h,f,near),get t(){return p.r.t},get w(){return p.r.w},get h(){return p.r.h},swap(){[p.r,p.w2]=[p.w2,p.r]}};return p};
K.step=(g,p,u)=>{K.draw(g,{uPrev:p,...u},{to:p.w2});p.swap()};
/* canvas texture: y runs down, sample with px/uRes */
K.tex=(c,o={})=>{const t=o.t||gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);par(o.mip?gl.LINEAR_MIPMAP_LINEAR:o.near?gl.NEAREST:gl.LINEAR,o.near?gl.NEAREST:gl.LINEAR,o.rep?gl.REPEAT:0);return{t}};
K.data=(w,h,d,t)=>{t=t||gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,d);par(gl.NEAREST,gl.NEAREST);return t};
K.paint=(fn,s=1,o)=>{const c=document.createElement('canvas');c.width=Math.round(K.W*s);c.height=Math.round(K.H*s);const g=c.getContext('2d',{willReadFrequently:!!(o&&o.read)});g.scale(s,s);fn(g,K.W,K.H);return c};
/* text that always fits: centre x, centre y, max width, max height */
K.word=(g,t,x,y,mw,mh,font,w=800)=>{g.textAlign='left';g.textBaseline='alphabetic';g.font=`${w} 200px ${font}`;let m=g.measureText(t);const W=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,z=200*Math.min(mw/W,mh/H);g.font=`${w} ${z}px ${font}`;m=g.measureText(t);g.textAlign='left';g.textBaseline='alphabetic';const X=x-(m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/2+m.actualBoundingBoxLeft,Y=y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;g.fillText(t,X,Y);return{x:X,y:Y,z,w:W*z/200,h:H*z/200}};
/* small incompressible fluid; v is y-down */
K.fluid=(w,h)=>{const S='uniform sampler2D uPrev,uVel;';const vel=K.pair(w,h,'rg16f'),pr=K.pair(w,h,'r16f'),dv=K.fbo(w,h,'r16f');
 const adv=K.prog(S+'uniform float uDt,uDis;void main(){vec2 v=gl_FragCoord.xy/uSz;o=texture(uPrev,v-texture(uVel,v).rg*uDt/uRes)*uDis;}'),
 spl=K.prog(S+'uniform vec2 uA,uF;uniform float uR;void main(){vec2 v=gl_FragCoord.xy/uSz;vec2 d=(v-uA)*uRes;o=texture(uPrev,v)+vec4(uF*exp(-dot(d,d)/(uR*uR)),0,0);}'),
 div=K.prog(S+'void main(){vec2 v=gl_FragCoord.xy/uSz,e=1./uSz;o=vec4(.5*(texture(uVel,v+vec2(e.x,0)).r-texture(uVel,v-vec2(e.x,0)).r+texture(uVel,v+vec2(0,e.y)).g-texture(uVel,v-vec2(0,e.y)).g),0,0,1);}'),
 jac=K.prog(S+'uniform sampler2D uDiv;void main(){vec2 v=gl_FragCoord.xy/uSz,e=1./uSz;o=vec4((texture(uPrev,v+vec2(e.x,0)).r+texture(uPrev,v-vec2(e.x,0)).r+texture(uPrev,v+vec2(0,e.y)).r+texture(uPrev,v-vec2(0,e.y)).r-texture(uDiv,v).r)*.25,0,0,1);}'),
 gra=K.prog(S+'uniform sampler2D uPr;void main(){vec2 v=gl_FragCoord.xy/uSz,e=1./uSz;vec2 g=.5*vec2(texture(uPr,v+vec2(e.x,0)).r-texture(uPr,v-vec2(e.x,0)).r,texture(uPr,v+vec2(0,e.y)).r-texture(uPr,v-vec2(0,e.y)).r);vec2 b=smoothstep(vec2(0),e*2.,v)*smoothstep(vec2(0),e*2.,1.-v);o=vec4((texture(uPrev,v).rg-g)*b,0,1);}');
 return{vel,push(x,y,fx,fy,r){K.step(spl,vel,{uA:[x/K.W,y/K.H],uF:[fx,fy],uR:r})},force(g,u){K.step(g,vel,u)},step(dt,dis=.99){K.step(adv,vel,{uVel:vel,uDt:dt,uDis:dis});K.draw(div,{uVel:vel},{to:dv});for(let i=0;i<18;i++)K.step(jac,pr,{uDiv:dv});K.step(gra,vel,{uPr:pr})},carry(p,dt,dis=1){K.step(adv,p,{uVel:vel,uDt:dt,uDis:dis})}}};
/* pointer */
const mv=e=>{if(!user){user=true;P.ghost=false}const x=e.clientX,y=e.clientY;if(!P.on){P.px=x;P.py=y}P.x=x;P.y=y;P.on=true};
addEventListener('pointermove',mv,{passive:true});cv.addEventListener('pointerdown',e=>{mv(e);P.down=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}K.tap&&K.tap(P.x,P.y,true)});
const up=e=>{if(P.down){P.down=false;K.lift&&K.lift(P.x,P.y)}if(e.pointerType==='touch')P.on=false};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('keydown',()=>{user=true;P.ghost=false});document.documentElement.addEventListener('pointerleave',()=>P.on=false);
const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<620;let qf=1,ema=0,since=0,vw=0,tier=0;
/* what the phone can manage, by its graphics chip; slow frames lower it further */
if(phone)try{const e=gl&&gl.getExtension('WEBGL_debug_renderer_info'),n=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'';tier=/Adreno[^\d]*(6[4-9]|7[3-9]|8)\d|Mali-G(7[6-9]|[67]\d\d)|Immortalis|Xclipse|Apple/.test(n)?1:0}catch(e){}
const size=()=>{vw=innerWidth;const W=K.W=innerWidth,H=K.H=innerHeight;K.tall=W/H<.8;K.u=Math.min(W,H)/900;let d=Math.min(devicePixelRatio||1,opt.dpr||2);while(W*H*d*d>(opt.max||4.2e6))d*=.93;if(phone)d=Math.min(d,(opt.flat?1.6:tier?1.35:1)*qf);K.dpr=d;cv.width=Math.round(W*d);cv.height=Math.round(H*d);auto.uRes=[W,H];auto.uFull=[cv.width,cv.height];auto.uDpr=d};
K.run=async o=>{K.o=o;if(!opt.flat&&!gl){document.body.classList.add('nogl');return}size();const f=(o.fonts||[]).map(([a,b])=>document.fonts.load(a,b));const all=Promise.all(f).then(()=>{if(live){o.build&&o.build()}}).catch(()=>{});await Promise.race([all,new Promise(r=>setTimeout(r,1600))]);o.init&&o.init();o.build&&o.build();live=true;last=performance.now();requestAnimationFrame(loop)};
let time=0;const loop=ms=>{requestAnimationFrame(loop);if(document.hidden)return;const dt=K.clamp((ms-last)/1000,0,.04);last=ms;const k=K.calm?.25:1;time+=dt*k;auto.uT=K.t=time;idle+=dt;
 if(!user&&!K.calm&&K.o.ghost&&time>(K.o.wait??1.2)){const g=K.o.ghost(time);if(g){if(!P.ghost||!P.on){P.px=g[0];P.py=g[1]}P.ghost=true;P.on=true;P.x=g[0];P.y=g[1];const d=!!g[2];if(d&&!P.down){P.down=true;K.tap&&K.tap(P.x,P.y,false)}else if(!d&&P.down){P.down=false;K.lift&&K.lift(P.x,P.y)}}else{P.on=false;if(P.down){P.down=false;K.lift&&K.lift(P.x,P.y)}}}
 const q=Math.max(dt,.004);P.vx=P.on?(P.x-P.px)/q:0;P.vy=P.on?(P.y-P.py)/q:0;P.d+=((P.down?1:0)-P.d)*(1-Math.exp(-dt*9));if(phone&&!opt.flat&&dt){ema=ema?ema*.88+dt*.12:dt;since+=dt;if(since>.7){since=0;if(ema>1/42&&qf>.5){qf=Math.max(.45,qf*Math.max(.55,Math.min(.86,Math.sqrt(1/56/ema))));ema=0;size();K.o.build&&K.o.build()}}}auto.uP=[P.x,P.y];auto.uV=[P.vx,P.vy];auto.uD=P.d;K.o.frame(dt*k,time);P.px=P.x;P.py=P.y};
let rz;addEventListener('resize',()=>{/* an address bar sliding away is not a new screen */if(phone&&innerWidth===vw&&Math.abs(innerHeight-K.H)<130)return;clearTimeout(rz);rz=setTimeout(()=>{if(!live)return;size();K.o.build&&K.o.build()},130)});
/* info sheet */
K.slip=(btn,get)=>{const d=document.createElement('dialog');document.body.append(d);document.querySelector(btn).addEventListener('click',()=>{const s=get();d.innerHTML='<form method="dialog" class="slip"><h2></h2><dl></dl><button>Close</button><small></small></form>';d.querySelector('h2').textContent=s.t;for(const[a,b]of s.r){const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;d.querySelector('dl').append(x,y)}d.querySelector('small').textContent=s.n||'Design concept. This business is imagined, so nothing is booked or sold.';d.showModal()});d.addEventListener('click',e=>{if(e.target===d)d.close()})};
{const f=document.createElement('footer');f.className='cr';f.innerHTML='<p>Concept website by <a href="https://intelligencelab.bond" rel="noopener">Intelligence Lab</a>. Developed by <a href="https://noushad.bro.bd" rel="noopener">Noushad</a>.</p>';document.body.append(f)}
document.querySelectorAll('.mark').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();location.reload()}));
return K};
