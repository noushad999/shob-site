'use strict';
/* Mihi: one simulated length of muslin carried through a whole site.
   Cloth runs on the CPU (position-based, works on every device), everything else in WebGL2. */
(()=>{
const Q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,coarse=matchMedia('(pointer:coarse)').matches;
const cv=document.getElementById('c'),root=document.documentElement;
const gl=Q.has('flat')?null:cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('shot')});
if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))){root.classList.add('flat');return}
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},PI=Math.PI;
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));

/* ---------- gl helpers ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uEye,uZen,uHor,uSunC,uSunD;uniform vec4 uSun;uniform float uT;uniform vec2 uRes;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
vec3 sky(vec3 d,float cl){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.32));float s=max(dot(d,uSunD),0.);c+=uSunC*(pow(s,5.)*.14+pow(s,34.)*.22)*uSun.y;
 if(cl>0.){vec2 q=d.xz/(h+.10);float f=fbm(q*vec2(.55,1.5)+vec2(uT*.006,2.));float k=smoothstep(.47,.80,f)*smoothstep(.0,.12,h)*smoothstep(.95,.4,h);c=mix(c,mix(uHor*1.12,uSunC,.22*uSun.y)+.05,k*.42*uSun.z);}
 float e=1.-uSun.x;c+=uSunC*uSun.w*smoothstep(e-.0003,e+.0003,s);return c;}
`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,HEAD+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+s.slice(0,90));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));['aQ','aA','aB'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}return{p,u}};
let G={};const use=(P,o)=>{gl.useProgram(P.p);let n=0;const all=Object.assign({},G,o);for(const k in P.u){const[l,t]=P.u[k],v=all[k];if(v===undefined)continue;if(t===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(l,n++)}else if(t===gl.FLOAT)gl.uniform1f(l,v);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,v);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,v);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l,v);else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,v);else gl.uniform1i(l,v)}};
const tex=(w,h,i,f,t,d,o={})=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d||null);const L=o.near?gl.NEAREST:gl.LINEAR,W=o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:L);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,L);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,W);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,W);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);return x};
const canv=(w,h,fn,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,o?gl.REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,o?gl.REPEAT:gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x};
const target=(w,h,o={})=>{const r={w,h,f:gl.createFramebuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,r.f);const half=o.byte?[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE]:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT];if(o.ms){r.c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,o.ms,half[0],w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r.c)}else{r.t=tex(w,h,...half);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,r.t,0)}if(o.depth){r.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r.d);o.ms?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,o.ms,gl.DEPTH_COMPONENT24,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r.d)}r.ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;return r};
const drop=r=>{if(!r)return;gl.deleteFramebuffer(r.f);if(r.t)gl.deleteTexture(r.t);if(r.c)gl.deleteRenderbuffer(r.c);if(r.d)gl.deleteRenderbuffer(r.d)};
const mesh=(q,qs,idx,inst=[])=>{const v=gl.createVertexArray(),bs=[];gl.bindVertexArray(v);const b=(d,l,s,dv)=>{const x=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,x);gl.bufferData(gl.ARRAY_BUFFER,d,dv?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0);if(dv)gl.vertexAttribDivisor(l,1);bs.push(x)};b(q,0,qs);inst.forEach(([d,s],i)=>b(d,i+1,s,true));if(idx){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{v,bs,n:idx?idx.length:q.length/qs,i:!!idx,k:inst.length?inst[0][0].length/inst[0][1]:0}};
const draw=(m,count)=>{gl.bindVertexArray(m.v);const k=count??m.k;if(m.i)k?gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,k):gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);else k?gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,k):gl.drawArrays(gl.TRIANGLES,0,m.n)};
const grid=(a,b)=>{const q=new Float32Array((a+1)*(b+1)*2),x=new Uint32Array(a*b*6);let o=0;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){q[o++]=i/a;q[o++]=j/b}o=0;for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;x.set([k,k+1,k+a+1,k+1,k+a+2,k+a+1],o);o+=6}return[q,2,x]};
const into=(r,clear)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,r?r.f:null);gl.viewport(0,0,r?r.w:cv.width,r?r.h:cv.height);if(clear){gl.depthMask(true);gl.clearColor(...clear);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}};
const blend=m=>{if(!m){gl.disable(gl.BLEND);return}gl.enable(gl.BLEND);m==='mul'?gl.blendFunc(gl.DST_COLOR,gl.ZERO):m==='add'?gl.blendFunc(gl.ONE,gl.ONE):gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)};

/* ---------- the cloth ---------- */
const lo=coarse||Q.has('lo')||(navigator.hardwareConcurrency||8)<=4;
const weak=lo&&!!window.PHONE&&PHONE.tier<1,mid=lo&&!!window.PHONE&&PHONE.tier>=1,NX=weak?36:mid?54:lo?46:70,NY=weak?53:mid?80:lo?68:104,N=NX*NY,CW=2,WL=-1.1;let CL=3,CLt=3;
const P=new Float32Array(N*3),O=new Float32Array(N*3),NR=new Float32Array(N*3),FW=new Float32Array(N*3),TP=new Float32Array(N*4),PV=new Float32Array(N*3),IM=new Float32Array(N).fill(1),TG=new Float32Array(NX*3),SP=new Float32Array(N),Y0=new Float32Array(N).fill(WL+.012);let slow=0;
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3;P[k]=(i/(NX-1)-.5)*CW*.84;P[k+1]=1.45-j/(NY-1)*CL;P[k+2]=.05*Math.sin(i*.55)+.01*Math.sin(j*.3);if(P[k+1]<WL+.01){P[k+2]+=WL-P[k+1];P[k+1]=WL+.012}}O.set(P);for(let i=0;i<NX;i++)IM[i]=0;
const con=(a,b,r,s,cut)=>{const wa=IM[a],wb=IM[b],w=wa+wb;if(!w)return;a*=3;b*=3;const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=Math.sqrt(x*x+y*y+z*z)+1e-9;if(cut&&l>r)return;const d=(l-r)/l*s/w,p=d*wa,q=d*wb;P[a]+=x*p;P[a+1]+=y*p;P[a+2]+=z*p;P[b]-=x*q;P[b+1]-=y*q;P[b+2]-=z*q};
let flip=0;
const S={ringR:9,ringY:.25,flow:0,ground:WL,bump:0,wind:[0,0,0],gust:1,wet:0,drag:.9985};
const bumpAt=(x,z)=>S.bump*(.05*Math.sin(x*5.1+z*2.3)+.04*Math.sin(z*6.7-x*3.1)+.010*Math.sin(x*11+z*9));
let grab=null;
function step(h,t){const rx=CW/(NX-1),ry=CL/(NY-1),rd=Math.hypot(rx,ry),h2=h*h,g=-3.6;
 for(let k=0;k<N;k++){if(!IM[k])continue;const a=k*3;let vx=(P[a]-O[a])*S.drag,vy=(P[a+1]-O[a+1])*S.drag,vz=(P[a+2]-O[a+2])*S.drag;const v2=vx*vx+vy*vy+vz*vz,m=.055;if(v2>m*m){const s=m/Math.sqrt(v2);vx*=s;vy*=s;vz*=s}
  O[a]=P[a];O[a+1]=P[a+1];O[a+2]=P[a+2];P[a]+=vx+FW[a]*h2;P[a+1]+=vy+(FW[a+1]+g)*h2;P[a+2]+=vz+FW[a+2]*h2}
 for(let i=0;i<NX;i++){const a=i*3;O[a]=P[a];O[a+1]=P[a+1];O[a+2]=P[a+2];P[a]=TG[a];P[a+1]=TG[a+1];P[a+2]=TG[a+2]}
 flip^=1;for(let jj=0;jj<NY;jj++){const j=flip?jj:NY-1-jj,o=j*NX;for(let ii=0;ii<NX;ii++){const i=flip?ii:NX-1-ii,k=o+i;if(j<NY-1)con(k,k+NX,ry,1);if(i<NX-1)con(k,k+1,rx,1);if(j<NY-1){if(i<NX-1)con(k,k+NX+1,rd,.35);if(i>0)con(k,k+NX-1,rd,.35)}if(i<NX-2)con(k,k+2,rx*2,.028,1);if(j<NY-2)con(k,k+NX*2,ry*2,.02,1)}}
 // tethers: no thread is ever longer than it is
 for(let j=1;j<NY;j++){const L=ry*j*1.015;for(let i=0;i<NX;i++){const k=(j*NX+i)*3,a=i*3,x=P[k]-P[a],y=P[k+1]-P[a+1],z=P[k+2]-P[a+2],l2=x*x+y*y+z*z;if(l2>L*L){const s=L/Math.sqrt(l2);P[k]=P[a]+x*s;P[k+1]=P[a+1]+y*s;P[k+2]=P[a+2]+z*s}}}
 if(grab)for(const[k,w,dx,dy,dz]of grab.v){const a=k*3;P[a]+=(grab.x+dx-P[a])*w;P[a+1]+=(grab.y+dy-P[a+1])*w;P[a+2]+=(grab.z+dz-P[a+2])*w}
 const R=S.ringR,fr=S.flow*h;for(let k=NX;k<N;k++){const a=k*3;if(R<2){const dy=Math.abs(P[a+1]-S.ringY),m=R*.86+.62*Math.pow(dy,1.18),r2=P[a]*P[a]+P[a+2]*P[a+2];if(r2>m*m){const s=m/Math.sqrt(r2);P[a]*=s;P[a+2]*=s}}
  const y0=Y0[k];if(S.lay&&!grab){const u=(k%NX)/(NX-1),v=((k/NX)|0)/(NY-1),dx=((u-.5)*CW*.90-P[a])*S.lay,dz=(S.lz+v*CL*.93-P[a+2])*S.lay,dy=Math.max(0,P[a+1]-y0-.02)*S.lay*-1.1;P[a]+=dx;O[a]+=dx;P[a+2]+=dz;O[a+2]+=dz;P[a+1]+=dy;O[a+1]+=dy}
  if(P[a+1]<y0){P[a+1]=y0;O[a+1]=y0;const f=S.bump>.5?.8:.06;O[a]+=(P[a]-O[a])*f;O[a+2]+=(P[a+2]-O[a+2])*f-fr*.10;if(S.flow)O[a]-=fr*.018*Math.sin(P[a+2]*3+t)}}}
function forces(t,ih){const[wx,wy,wz]=S.wind,G0=S.gust;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,l=(i?k-1:k)*3,r=(i<NX-1?k+1:k)*3,u=(j?k-NX:k)*3,d=(j<NY-1?k+NX:k)*3,ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=P[r+2]-P[l+2],bx=P[d]-P[u],by=P[d+1]-P[u+1],bz=P[d+2]-P[u+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const q=1/(Math.sqrt(x*x+y*y+z*z)+1e-9);x*=q;y*=q;z*=q;const a=k*3;Y0[k]=S.ground+.012+(S.bump?bumpAt(P[a],P[a+2])+.16*S.bump:0)+(S.flow?(.016*Math.sin(P[a+2]*7-t*3.2+P[a]*2.1)+.010*Math.sin(P[a]*9+t*2.3))*S.flow:0);NR[a]=x;NR[a+1]=y;NR[a+2]=z;
  const X=P[a],Y=P[a+1],Z=P[a+2],s=.55+.45*Math.sin(t*.9+X*1.3-Y*.8)+.35*Math.sin(t*2.3-X*2.7+Y*2.1),c=.5*Math.sin(t*1.7+Y*3.1+X*4.3);const vx=(P[a]-O[a])*ih,vy=(P[a+1]-O[a+1])*ih,vz=(P[a+2]-O[a+2])*ih;const f=((wx*s*G0-vx)*x+(wy*s*G0-vy)*y+((wz*s+c*Math.hypot(wx,wz)*.5)*G0-vz)*z)*3.1;FW[a]=x*f;FW[a+1]=y*f;FW[a+2]=z*f}
 for(const p of puffs){for(let k=0;k<N;k++){const a=k*3,x=P[a]-p.x,y=P[a+1]-p.y,z=P[a+2]-p.z,e=Math.exp(-(x*x+y*y+z*z*.4)*9);if(e>.01){FW[a]+=p.vx*e;FW[a+1]+=p.vy*e;FW[a+2]+=p.vz*e}}p.l-=.06}puffs=puffs.filter(p=>p.l>0)}
let puffs=[];
const bs=t=>{const a=1-t;return[a*a*a/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6]};
const surf=(u,v)=>{const x=u*(NX-1),y=v*(NY-1),i=Math.floor(x),j=Math.floor(y),a=bs(x-i),b=bs(y-j),r=[0,0,0];for(let n=0;n<4;n++)for(let m=0;m<4;m++){const k=(clamp(j+n-1,0,NY-1)*NX+clamp(i+m-1,0,NX-1))*3,w=a[m]*b[n];r[0]+=TP[k/3*4]*w;r[1]+=TP[k/3*4+1]*w;r[2]+=TP[k/3*4+2]*w}return r};

/* ---------- shaders ---------- */
const SPL=`uniform sampler2D uP;uniform mat4 uV;uniform float uMir,uWl;
vec3 tp(int i,int j){return texelFetch(uP,ivec2(clamp(i,0,${NX-1}),clamp(j,0,${NY-1})),0).xyz;}
void spl(vec2 q,out vec3 p,out vec3 du,out vec3 dv){vec2 x=q*vec2(${NX-1}.,${NY-1}.);ivec2 i=ivec2(floor(x));vec2 t=fract(x),a=1.-t,t2=t*t,t3=t2*t;
 vec2 w0=a*a*a/6.,w1=(3.*t3-6.*t2+4.)/6.,w2=(-3.*t3+3.*t2+3.*t+1.)/6.,w3=t3/6.,d0=-a*a*.5,d1=1.5*t2-2.*t,d2=-1.5*t2+t+.5,d3=t2*.5;
 float wx[4]=float[4](w0.x,w1.x,w2.x,w3.x),wy[4]=float[4](w0.y,w1.y,w2.y,w3.y),ex[4]=float[4](d0.x,d1.x,d2.x,d3.x),ey[4]=float[4](d0.y,d1.y,d2.y,d3.y);p=du=dv=vec3(0.);
 for(int n=0;n<4;n++){vec3 r=vec3(0.),e=vec3(0.);for(int m=0;m<4;m++){vec3 c=tp(i.x+m-1,i.y+n-1);r+=c*wx[m];e+=c*ex[m];}p+=r*wy[n];du+=e*wy[n];dv+=r*ey[n];}}
vec4 cam(vec3 p){if(uMir>.5)p.y=2.*uWl-p.y;return uV*vec4(p-uEye,1.);}
`;
const CLOTH=prog(`in vec2 aQ;${SPL}out vec3 vP;out vec3 vN;out vec3 vU;out vec2 vQ;void main(){vec3 p,a,b;spl(aQ,p,a,b);vP=p;vN=cross(a,b);vU=a;vQ=aQ;gl_Position=cam(p);if(uMir>1.5)gl_Position=vec4(p.xz/2.6,0.,1.);}`,
`in vec3 vP;in vec3 vN;in vec3 vU;in vec2 vQ;uniform float uAdd,uMir,uWet,uCnt,uWl,uNm,uMo;uniform vec3 uTint;uniform vec2 uSize;uniform sampler2D uButi,uName;out vec4 o;
void main(){if(uMir==1.&&vP.y<uWl)discard;vec3 V=normalize(uEye-vP),n=normalize(vN);
 // fine creases that the simulation is too coarse to hold
 vec2 m=vQ*uSize;float c1=noise(m*vec2(26.,5.)+3.)+.5*noise(m*vec2(61.,13.)),c2=noise(m*vec2(26.,5.)+vec2(3.35,3.))+.5*noise(m*vec2(61.,13.)+vec2(.35,0.));vec3 tu=normalize(vU);n=normalize(n+tu*(c1-c2)*.55*(1.-uWet));
 float side=sign(dot(n,V)+1e-5);n*=side;float nv=max(dot(n,V),.0);if(uMir>1.5)nv=max(abs(normalize(vN).y),.15);
 // pattern, worked in by hand as a second heavier weft
 vec2 cell=m*vec2(5.,5.);cell.x+=.5*mod(floor(cell.y),2.);float b=texture(uButi,cell).r*smoothstep(.02,.03,vQ.x)*smoothstep(.98,.97,vQ.x);
 float e=min(vQ.x,1.-vQ.x)*uSize.x;float bd=smoothstep(.004,.006,e)*smoothstep(.016,.014,e)+smoothstep(.026,.028,e)*smoothstep(.032,.030,e);float hb=(1.-vQ.y)*uSize.y;bd=max(bd,smoothstep(.03,.034,hb)*smoothstep(.075,.071,hb));
 vec2 nq=(vQ-vec2(.5,.40))*uSize/vec2(1.5,.30)+.5;float nm=0.;if(all(greaterThan(nq,vec2(0.)))&&all(lessThan(nq,vec2(1.))))nm=texture(uName,nq).r*uNm;b*=1.-uNm*step(abs(nq.y-.5),.62)*step(abs(nq.x-.5),.55);float pt=clamp(max(b*uMo,max(bd*.8,nm*1.15)),0.,1.15);
 float d=.30*pow(300./uCnt,.35)*(1.+1.05*pt);float mean=(1.-(1.-d)*(1.-d))*mix(.66,.95,pt);
 // the threads themselves, once you are close enough
 vec2 a=m*uCnt*39.37;vec2 pf=fwidth(a);float fw=max(pf.x,pf.y),det=smoothstep(.62,.16,fw);float al=mean,shade=1.;vec3 tn=n;
 {float l=log2(max(fw,1e-4))+2.2,k=floor(l),t=l-k;float s=0.;for(int i=0;i<2;i++){float q=exp2(-(k+float(i)));float z=noise(vec2(a.x*q,a.y*q*.018+k*7.))+noise(vec2(a.x*q*.018+3.,a.y*q+k*5.));s+=z*(i==0?1.-t:t);}al*=clamp(.62+.40*s,.3,1.6);shade*=.86+.15*s;}
 if(det>0.){vec2 id=floor(a),f=fract(a)-.5;float ov=mod(id.x+id.y,2.)*2.-1.;f.x+=(noise(vec2(id.x*3.3,a.y*.31))-.5)*.30;f.y+=(noise(vec2(a.x*.31,id.y*3.7+9.))-.5)*.30;
  float rx=d*.5*(.70+.62*noise(vec2(id.x*7.1,a.y*.17))),ry=d*.5*(.70+.62*noise(vec2(a.x*.17,id.y*5.3+4.)));float hx=1.-f.x*f.x/(rx*rx),hy=1.-f.y*f.y/(ry*ry);
  float ax=smoothstep(rx+fw*.7,rx-fw*.7,abs(f.x)),ay=smoothstep(ry+fw*.7,ry-fw*.7,abs(f.y));float zx=sqrt(max(hx,0.))*rx+ov*.17*cos(f.y*3.1416),zy=sqrt(max(hy,0.))*ry-ov*.17*cos(f.x*3.1416);
  float top=ax>.5&&(ay<.5||zx>zy)?1.:0.;vec2 g=top>.5?vec2(f.x/rx,(a.y+f.x/rx*.16)):vec2(f.y/ry,(a.x+f.y/ry*.16));float fib=noise(vec2(g.x*5.+g.y*4.,g.y*2.2))*.6+noise(vec2(g.x*13.+g.y*9.,g.y*3.))*.4;
  vec3 tv=cross(n,tu);tn=normalize(n*(.35+sqrt(max(1.-g.x*g.x,0.)))+(top>.5?tu:tv)*g.x*.9);float under=top>.5?1.:mix(1.,.62,ax);shade=(.62+.62*fib)*under*(.55+.45*sqrt(max(1.-g.x*g.x,0.)));
  float hair=smoothstep(.05+fw*.3,.0,abs(noise(a*vec2(1.1,.7)+id.yx*.0)-.5))*smoothstep(.62,.80,noise(a*.55+7.))*.28;float cov=max(max(ax,ay)*.93,hair);al=mix(mean,cov,det);shade=mix(1.,shade*1.25,det);n=normalize(mix(n,tn,det));}
 al=1.-pow(1.-clamp(al,0.,.985),1./max(nv,.16));al*=1.-.80*uWet*(1.-pt*.35);al=clamp(al,0.,1.);
 if(uAdd<.5){o=vec4(mix(vec3(1.),uTint*mix(.20,.55,uWet),al),1.);return;}
 vec3 L=uSunD;float nl=dot(n,L);float fr=max(nl,0.),bk=max(-nl,0.),fw2=pow(max(dot(-V,L),0.),7.);vec3 am=mix(uHor,uZen,.5+.5*n.y*side)*.62+.03;
 vec3 c=mix(uTint,vec3(.95,.94,.90),clamp(pt,0.,1.)*.62)*(am+uSunC*(fr*.62+bk*.80+fw2*.95)*uSun.y)*shade;c+=uSunC*pow(1.-nv,4.)*.18*uSun.y;vec3 H=normalize(L+V);c+=uSunC*uWet*pow(max(dot(n,H),0.),60.)*2.2;c*=.94+.14*noise(m*vec2(7.,190.))*(1.-det);c=c/(1.+max(c.r,max(c.g,c.b))*.28);o=vec4(c*al,1.);}`);
const BG=prog(`in vec2 aQ;out vec2 v;void main(){v=aQ;gl_Position=vec4(aQ,0.,1.);}`,
`in vec2 v;uniform vec3 uRx,uRy,uRz,uWat;uniform float uMir,uWl,uGr,uDeep,uShOn,uRip;uniform sampler2D uRef,uSh,uH;out vec4 o;
vec2 wv(vec2 w,float t){vec2 g=vec2(0.);float a=1.;vec2 k=w;for(int i=0;i<4;i++){float s=1.7*pow(1.85,float(i));float e=.06;float n0=noise(k*s+vec2(uT*.35,-uT*.5)),nx=noise((k+vec2(e/s,0.))*s+vec2(uT*.35,-uT*.5)),ny=noise((k+vec2(0.,e/s))*s+vec2(uT*.35,-uT*.5));g+=vec2(nx-n0,ny-n0)/e*a*.055;a*=.72;k=mat2(.8,.6,-.6,.8)*k+5.;if(s*t>240.)break;}return g;}
float bedh(vec2 p){return noise(p*3.)*.5+noise(p*9.)*.25;}
vec3 bed(vec2 p){vec3 s=mix(vec3(.42,.36,.25),vec3(.62,.55,.40),noise(p*2.1))*.60;s*=.86+.2*noise(p*60.);vec2 q=p*7.;vec2 i=floor(q);float bd=9.;float id=0.;vec2 off=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(x,y);float h=hash(i+c);vec2 r=c+vec2(h,hash(i+c+17.))*.8+.1-fract(q);float R=.16+.34*hash(i+c+31.);float d=length(r*vec2(1.,1.+h*.6))/R;if(h>.42&&d<bd){bd=d;id=h;off=r/R;}}
 if(bd<1.12){float l=.55+.55*dot(-off,vec2(.4,.6))+.25*(1.-bd);vec3 pc=mix(mix(vec3(.13,.17,.19),vec3(.42,.20,.14),step(.68,id)),vec3(.55,.53,.46),step(.86,id));s=mix(s*.55,pc*l*(.9+.3*noise(p*40.)),smoothstep(1.03,.96,bd));}return s;}
void main(){vec3 d=normalize(uRz+uRx*v.x+uRy*v.y);if(uMir>.5){d.y=abs(d.y);o=vec4(sky(d,1.),1.);return;}if(d.y>=-.0006){o=vec4(sky(d,1.),1.);return;}
 float t=(uEye.y-uWl)/-d.y;vec3 p=uEye+d*t;vec2 w=p.xz;vec2 g=wv(w,t)*(.55+.45*uDeep)/(1.+t*.045);vec2 ru=w/5.2+.5;vec2 rg=vec2(0.);if(all(greaterThan(ru,vec2(.02)))&&all(lessThan(ru,vec2(.98)))&&uRip>.5){float e=1./200.;rg=vec2(texture(uH,ru+vec2(e,0.)).r-texture(uH,ru-vec2(e,0.)).r,texture(uH,ru+vec2(0.,e)).r-texture(uH,ru-vec2(0.,e)).r)*2.4;}
 vec3 n=normalize(vec3(-g.x-rg.x,1.,-g.y-rg.y));float F=.02+.98*pow(1.-max(dot(-d,n),0.),5.);vec2 s=gl_FragCoord.xy/uRes;vec2 of=vec2(n.x,-abs(n.z)*1.2)*.16*min(1.,3./t);vec3 R=texture(uRef,clamp(s+of,.002,.998)).rgb;
 vec3 rd=refract(d,n,.75);float dep=.34+.22*uDeep;float tb=dep/max(-rd.y,.2);vec2 pb=w+rd.xz*tb;vec3 b=bed(pb);vec2 cg=wv(pb*1.3+uT*.03,1.)*9.;float cau=pow(clamp(1.-abs(noise(pb*3.4+cg*.10+uT*.22)-noise(pb*3.9-cg*.09-uT*.19))*2.3,0.,1.),7.);vec3 sd=vec3(1.);vec2 su=pb/5.2+.5;if(uShOn>.5&&all(greaterThan(su,vec2(0.)))&&all(lessThan(su,vec2(1.)))){sd=texture(uSh,su+vec2(.018,.012)).rgb;}
 b*=(mix(uHor,uZen,.4)*.42+uSunC*uSun.y*(.55+cau*.62)*max(uSunD.y,.12))*mix(vec3(1.),sd,.92);vec3 ab=exp(-vec3(1.35,.36,.44)*tb);vec3 body=b*ab+uWat*(1.-ab.r)*(uHor+uZen)*.5;vec3 c=mix(body,R,F);
 vec3 H=normalize(uSunD-d);c+=uSunC*uSun.y*pow(max(dot(n,H),0.),420.)*7.*step(.05,uSunD.y+.05);
 if(uGr>0.){float k=smoothstep(0.,.22,uGr*1.35-.16-noise(w*.9)*.55*(1.-uGr)-length(w)*.03*(1.-uGr));vec3 gr=mix(vec3(.018,.070,.024),vec3(.06,.17,.05),fbm(w*2.6));gr*=.6+.7*noise(w*vec2(38.,38.));gr=gr*((uHor+uZen)*.75+uSunC*uSun.y*.35);vec2 gu=w/5.2+.5;if(uShOn>.5&&all(greaterThan(gu,vec2(0.)))&&all(lessThan(gu,vec2(1.))))gr*=mix(vec3(1.),texture(uSh,gu).rgb,.7);c=mix(c,gr,k);}
 c=mix(c,uHor*1.0+uSunC*pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(uSunD.x,0.,uSunD.z))),0.),12.)*.12*uSun.y,1.-exp(-max(t-4.,0.)*mix(.020,.075,uGr)));o=vec4(c,1.);}`);
const SOLID=prog(`in vec2 aQ;in vec4 aA;in vec4 aB;${SPL}uniform float uRing;uniform vec4 uTor;out vec3 vP;out vec3 vN;out vec3 vM;void main(){vec3 p,n;if(uRing>.5){float a=aQ.x*6.28318,b=aQ.y*6.28318;vec3 r=vec3(cos(a),0.,sin(a));float tl=.22;n=r*cos(b)+vec3(0.,sin(b),0.);p=r*uTor.y+n*uTor.z*vec3(1.,1.6,1.);mat3 T=mat3(1.,0.,0.,0.,cos(tl),sin(tl),0.,-sin(tl),cos(tl));p=T*p+vec3(0.,uTor.x,0.);n=T*n;vM=vec3(a,b,0.);}
 else{vec3 ax=aB.xyz-aA.xyz;float L=length(ax);ax/=L;vec3 s=normalize(cross(ax,vec3(.1,.2,1.))),t=cross(ax,s);float a=aQ.x*6.28318,y=aQ.y*L;float nd=exp(-pow((fract(y/.42+aB.w)-.5)*.42/.012,2.));float r=aA.w*(1.+.13*nd-.10*aQ.y);n=s*cos(a)+t*sin(a);p=aA.xyz+ax*y+n*r;vM=vec3(a,y,nd);}vP=p;vN=n;gl_Position=cam(p);}`,
`in vec3 vP;in vec3 vN;in vec3 vM;uniform float uRing,uMir,uWl;uniform vec4 uTor;out vec4 o;void main(){if(uMir==1.&&vP.y<uWl)discard;vec3 n=normalize(vN),V=normalize(uEye-vP),L=uSunD;float nl=max(dot(n,L),0.);vec3 am=mix(uHor,uZen,.5+.5*n.y);vec3 c;
 if(uRing>.5){vec3 r=reflect(-V,n);vec3 e=r.y>0.?sky(r,0.):mix(uHor,vec3(.02,.03,.03),smoothstep(0.,-.5,r.y));vec3 au=vec3(1.,.66,.24);c=au*(e*1.15+.05)+uSunC*pow(max(dot(r,L),0.),60.)*4.*uSun.y+au*pow(max(dot(r,normalize(vec3(.6,.7,.8))),0.),24.)*1.6;}
 else{vec3 b=mix(vec3(.20,.17,.055),vec3(.36,.25,.10),noise(vec2(vM.x*3.,vM.y*9.)));b*=.82+.25*noise(vec2(vM.x*30.,vM.y*3.));b=mix(b,vec3(.10,.07,.03),vM.z*.7);if(vP.y<uWl+.10)b*=mix(.35,1.,smoothstep(uWl+.02,uWl+.10,vP.y));c=b*(am*.75+uSunC*nl*uSun.y*1.1)+uSunC*pow(1.-max(dot(n,V),0.),3.)*.20*uSun.y;}o=vec4(c,1.);}`);
const WORD=prog(`in vec2 aQ;${SPL}uniform vec4 uBox;out vec2 vT;out float vY;void main(){vT=vec2(aQ.x*.5+.5,.5-aQ.y*.5);vec3 p=vec3(uBox.x+aQ.x*uBox.z,uBox.y+aQ.y*uBox.w,-1.5);vY=p.y;gl_Position=cam(p);}`,`in vec2 vT;in float vY;uniform sampler2D uTx;uniform vec4 uInk;uniform float uWl;out vec4 o;void main(){if(vY<uWl)discard;float a=texture(uTx,vT).r*uInk.a;o=vec4(uInk.rgb*a,a);}`);
const GRASS=prog(`in vec2 aQ;in vec4 aA;in vec4 aB;${SPL}uniform float uGr;out vec3 vC;out vec2 vS;out float vK;void main(){float g=smoothstep(0.,1.,uGr*1.7-aB.x*.7);float y=aQ.y;float h=aA.z*g;float ca=cos(aA.w),sa=sin(aA.w);float w=.0052*(1.-y*y*.92)*(.8+aB.y*.8);float b=(.35+.5*aB.y)*h;float wi=(noise(aA.xy*1.7+vec2(uT*.7,0.))-.5)*.10*y*y*h/.2;vec3 p=vec3(aA.x,uWl-.01,aA.y)+vec3(ca,0.,sa)*aQ.x*w+vec3(-sa,0.,ca)*b*y*y+vec3(wi,h*y*(1.-.25*y*aB.y),wi*.5);vS=aA.xy/5.2+.5;vK=y;vC=mix(vec3(.020,.055,.010),mix(vec3(.055,.20,.055),vec3(.15,.27,.075),aB.x),y);gl_Position=g<.01?vec4(9.):cam(p);}`,
`in vec3 vC;in vec2 vS;in float vK;uniform sampler2D uSh;out vec4 o;void main(){vec3 s=all(greaterThan(vS,vec2(0.)))&&all(lessThan(vS,vec2(1.)))?texture(uSh,vS).rgb:vec3(1.);o=vec4(vC*((uHor+uZen)*.85+uSunC*uSun.y*(.35+.75*vK*vK))*mix(vec3(1.),s,.55),1.);}`);
const DEW=prog(`in vec2 aQ;in vec4 aA;${SPL}uniform float uDew,uPx;out vec2 vQ;out vec3 vR,vU2,vF;out float vH;void main(){vec3 p,a,b;spl(aA.xy,p,a,b);vec3 n=normalize(cross(a,b));vF=normalize(uEye-p);n*=sign(n.y+1e-4);float r=aA.z*uDew;vR=normalize(cross(vec3(0.,1.,0.),vF));vU2=cross(vF,vR);p+=n*r*.55+vF*r*.4;p+=(vR*aQ.x+vU2*aQ.y)*r;vQ=aQ;vH=aA.w;gl_Position=r<.0004?vec4(9.):cam(p);}`,
`in vec2 vQ;in vec3 vR,vU2,vF;in float vH;out vec4 o;void main(){float r2=dot(vQ,vQ);if(r2>1.)discard;float z=sqrt(1.-r2);vec3 n=vR*vQ.x+vU2*vQ.y+vF*z;vec3 d=refract(-vF,n,.752);d=normalize(d-n*.55);vec3 e=d.y>0.?sky(d,0.):mix(uHor*.55,vec3(.05,.12,.03),smoothstep(0.,-.35,d.y));vec3 r=reflect(-vF,n);float F=.03+.97*pow(1.-z,5.);vec3 c=mix(e*1.12,sky(vec3(r.x,abs(r.y),r.z),0.),F);c*=mix(.55,1.,z);c+=uSunC*uSun.y*(pow(max(dot(r,uSunD),0.),90.)*9.+pow(max(dot(d,uSunD),0.),16.)*1.3);c+=uSunC*smoothstep(.20,.03,length(vQ-vec2(-.34,.42)))*4.5*uSun.y;c+=vec3(.10,.13,.15)*(1.-z);float a=smoothstep(1.,.86,r2);o=vec4(c*a,a);}`);
const FS=`in vec2 aQ;out vec2 v;void main(){v=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`;
const RIP=prog(FS,`in vec2 v;uniform sampler2D uA;uniform vec4 uHit;out vec4 o;void main(){vec2 e=1./vec2(textureSize(uA,0));vec2 a=texture(uA,v).rg;float s=(texture(uA,v+vec2(e.x,0.)).r+texture(uA,v-vec2(e.x,0.)).r+texture(uA,v+vec2(0.,e.y)).r+texture(uA,v-vec2(0.,e.y)).r)*.25;float h=a.r+(a.r-a.g)*.985+(s-a.r)*.9;h*=.996;vec2 d=(v-uHit.xy)/uHit.z;h-=uHit.w*exp(-dot(d,d));vec2 b=smoothstep(vec2(0.),vec2(.05),v)*smoothstep(vec2(1.),vec2(.95),v);o=vec4(h*b.x*b.y,a.r,0.,1.);}`);
const DOWN=prog(FS,`in vec2 v;uniform sampler2D uA;uniform vec3 uK;out vec4 o;void main(){vec3 c=vec3(0.);if(uK.z>.5){vec2 e=.5/vec2(textureSize(uA,0));for(int i=0;i<4;i++){vec3 s=texture(uA,v+vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*e*1.5).rgb;s=min(s,vec3(9.));c+=s*smoothstep(.85,2.2,max(s.r,max(s.g,s.b)));}c*=.25;}else{float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)*.09);c+=texture(uA,v+uK.xy*float(i)*1.5).rgb*g;w+=g;}c/=w;}o=vec4(c,1.);}`);
const COPY=prog(FS,`in vec2 v;uniform sampler2D uA;out vec4 o;void main(){o=texture(uA,v);}`);
const POST=prog(FS,`in vec2 v;uniform sampler2D uA,uB;uniform float uFade,uShp;out vec4 o;void main(){vec3 c=texture(uA,v).rgb;if(uShp>0.){vec2 e=1./vec2(textureSize(uA,0));const vec3 Y=vec3(.3,.59,.11);
#define LU(q) (1.-exp(-1.6*dot(texture(uA,v+(q)*e).rgb,Y)))
float nw=LU(vec2(-1.,-1.)),ne=LU(vec2(1.,-1.)),sw=LU(vec2(-1.,1.)),se=LU(vec2(1.,1.)),m=1.-exp(-1.6*dot(c,Y)),lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));
if(hi-lo>max(.035,hi*.10)){vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));d=clamp(d/(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03,.008)),-8.,8.)*e;vec3 A=.5*(texture(uA,v-d/6.).rgb+texture(uA,v+d/6.).rgb),B=A*.5+.25*(texture(uA,v-d*.5).rgb+texture(uA,v+d*.5).rgb);float l=1.-exp(-1.6*dot(B,Y));c=l<lo||l>hi?A:B;}
else{vec3 b=(texture(uA,v+vec2(e.x,0.)).rgb+texture(uA,v-vec2(e.x,0.)).rgb+texture(uA,v+vec2(0.,e.y)).rgb+texture(uA,v-vec2(0.,e.y)).rgb)*.25;c=max(c+(c-b)*uShp,0.);}}c+=texture(uB,v).rgb*.55;c*=.92;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));c+=(hash(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.;o=vec4(c*uFade,1.);}`);

/* ---------- geometry ---------- */
const QD=mesh(new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),2),CM=mesh(...grid(weak?100:mid?160:lo?120:200,weak?156:mid?250:lo?190:320));
const posts=[[-1.02,WL-.9,-.02,.034, -1.00,1.62,-.02,.1],[1.03,WL-.9,-.02,.036, 1.01,1.66,-.02,.45],[-1.34,1.47,0,.022, 1.36,1.475,0,.2]];
const cy=grid(14,40),PO=mesh(cy[0],2,cy[2],[[new Float32Array(posts.flatMap(p=>p.slice(0,4))),4],[new Float32Array(posts.flatMap(p=>p.slice(4))),4]]),to=grid(lo?90:160,20),TO=mesh(to[0],2,to[2],[[new Float32Array(4),4],[new Float32Array(4),4]]);
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const nb=weak?4200:mid?9000:lo?4200:15000,ga=new Float32Array(nb*4),gb=new Float32Array(nb*4);for(let i=0;i<nb;i++){const a=rnd()*6.283,r=Math.pow(rnd(),.62)*3.1,x=Math.cos(a)*r,z=Math.sin(a)*r,under=Math.abs(x)<1&&z>-1.5&&z<1.6;ga.set([x,z,(under?.05+.10*rnd():.09+.20*rnd())*(.8+r*.12),rnd()*6.283],i*4);gb.set([rnd(),rnd(),0,0],i*4)}
const bl=[];for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4;bl.push(-1,a,1,a,-1,b,-1,b,1,a,1,b)}const GM=mesh(new Float32Array(bl),2,null,[[ga,4],[gb,4]]);
const nd=weak?1300:mid?2100:lo?800:2600,da=new Float32Array(nd*4),d0=new Float32Array(nd);for(let i=0;i<nd;i++){d0[i]=.0048+.0165*Math.pow(rnd(),3.4);da.set([.03+.94*rnd(),.03+.94*rnd(),d0[i],rnd()],i*4)}const DM=mesh(new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),2,null,[[da,4]]);
const pTex=tex(NX,NY,gl.RGBA32F,gl.RGBA,gl.FLOAT,TP,{near:true});
const buti=canv(256,256,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.translate(w/2,w/2);g.fillStyle='#fff';for(let i=0;i<4;i++){g.save();g.rotate(i*PI/2);g.beginPath();g.moveTo(0,-7);g.lineTo(13,-25);g.lineTo(0,-46);g.lineTo(-13,-25);g.fill();g.restore();g.save();g.rotate(PI/4+i*PI/2);g.beginPath();g.moveTo(0,-9);g.lineTo(6,-20);g.lineTo(0,-31);g.lineTo(-6,-20);g.fill();g.restore()}g.fillRect(-4,-4,8,8)},true);
let nameTex=canv(8,8,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w)}),wordTex=nameTex,wordOk=false;
const paintName=s=>{gl.deleteTexture(nameTex===wordTex?null:nameTex);nameTex=canv(1024,205,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);if(!s)return;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let z=170;g.font=`600 ${z}px "Anek Bangla","Anek Latin",sans-serif`;const m=g.measureText(s).width;if(m>900){z*=900/m;g.font=`600 ${z}px "Anek Bangla","Anek Latin",sans-serif`}g.fillText(s,w/2,h*.54)})};
document.fonts.load('600 90px "Anek Bangla"','মিহি').catch(()=>{}).then(()=>{wordTex=canv(lo&&!mid?1024:2048,lo&&!mid?512:1024,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font=`600 ${h*.5}px "Anek Bangla","Nirmala UI",sans-serif`;let m=g.measureText('মিহি');const W=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,s=Math.min(w*.96/W,h*.96/H);g.font=`600 ${h*.5*s}px "Anek Bangla","Nirmala UI",sans-serif`;m=g.measureText('মিহি');g.fillText('মিহি',w/2-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)});wordOk=true});

/* ---------- places: light, camera, how the cloth is held ---------- */
const C=[
 {zen:'#3b93c8',hor:'#ffc9a2',sun:'#ff8a50',dir:[.10,.115,-1],s:[.0052,1,1,5],wat:'#1f5a66',t:[0,.12,0],d:5.1,az:0,el:-.045,ox:0,oy:0,top:[1.45,0,.84],w:[.25,0,1.5],deep:1},
 {zen:'#0c3a70',hor:'#2f679c',sun:'#ffb98a',dir:[.35,.5,.8],s:[.0001,1.25,.6,0],wat:'#1f5a66',t:null,d:1.5,az:0,el:0,ox:0,oy:0,top:[1.45,0,.84],w:[.1,0,.35],deep:1},
 {zen:'#061726',hor:'#1f4f5e',sun:'#ffd6a0',dir:[-.62,.42,.36],s:[.0001,.95,.55,0],wat:'#0b3038',t:[0,.22,0],d:4.7,az:.25,el:.01,ox:0,oy:0,top:[1.45,0,.84],w:[.25,0,.55],deep:1},
 {zen:'#3f9fb4',hor:'#c9efe2',sun:'#fff0cf',dir:[.34,.88,.18],s:[.0016,1.15,1,4],wat:'#0f7a66',t:[.05,WL,.12],d:4.7,az:.42,el:.80,ox:0,oy:.02,top:[WL+.02,-1.42,.86],w:[0,0,.1],deep:.55},
 {zen:'#2b478c',hor:'#e8b79c',sun:'#ffc48a',dir:[-.55,.26,-.72],s:[.0030,.8,1,4],wat:'#31566b',t:[.05,WL+.10,.15],d:2.5,az:.42,el:.36,ox:0,oy:.12,top:[WL+.20,-1.42,.90],w:[0,0,0],deep:.6},
 {zen:'#08243f',hor:'#3b7f92',sun:'#ffd2a8',dir:[1.9,.30,-.75],s:[.0040,.9,1,5],wat:'#16384a',t:[0,.12,0],d:5.1,az:-.10,el:-.045,ox:.0,oy:.13,top:[1.45,0,.84],w:[-.2,0,1.0],deep:1}
].map(c=>({...c,zen:hex(c.zen),hor:hex(c.hor),sun:hex(c.sun),wat:hex(c.wat),dir:(l=>c.dir.map(x=>x/l))(Math.hypot(...c.dir))}));
const secs=[...document.querySelectorAll('[data-ch]')];let pos=0,posT=0,qs=[0,0,0,0,0,0],covered=false;
const readScroll=()=>{const y=scrollY,H=innerHeight;let p=0;secs.forEach((s,i)=>{const a=s.offsetTop,h=s.offsetHeight,end=a+h-H;qs[i]=clamp((y-a)/Math.max(1,end-a),0,1);if(i<secs.length-1){if(y>=a)p=i+clamp((y-end)/H,0,1)}else if(y>=a)p=i});posT=p;const pg=document.getElementById('page');covered=pg&&pg.getBoundingClientRect().top<=0};
addEventListener('scroll',readScroll,{passive:true});

/* ---------- sizes and quality ---------- */
/* on a phone the sky and the water are drawn smaller than the cloth: they are soft anyway, and the threads stay sharp */const low=window.PHONE?.8:.46,soft=window.PHONE?[.62,.7,.75][PHONE.tier]||.62:0;let W=1,H=1,scale=1,ms=0,T={},maxS=Math.min(devicePixelRatio||1,window.PHONE?2.2:lo?1.6:2),q0=+Q.get('q')||0;scale=q0||Math.min(maxS,window.PHONE?maxS:lo?1.1:1.5);
const msMax=Math.max(0,...(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[0]));ms=window.PHONE&&PHONE.tier<1?0:Math.min(4,msMax);
function size(){W=innerWidth;H=innerHeight;const w=cv.width=Math.max(2,Math.round(W*scale)),h=cv.height=Math.max(2,Math.round(H*scale));for(const k in T)drop(T[k]);T={R:target(w,h),A:target(w>>2,h>>2),B:target(w>>2,h>>2),M:target(w>>1,h>>1,{depth:true})};if(soft)T.G=target(Math.round(w*soft),Math.round(h*soft));T.S=ms?target(w,h,{ms,depth:true}):null;if(!T.S||!T.S.ok){drop(T.S);ms=0;drop(T.R);T.R=target(w,h,{depth:true});T.S=null}readScroll()}
const SH=target(lo&&!mid?256:512,lo&&!mid?256:512,{byte:true});let H1=target(256,256),H2=target(256,256);for(const t of[H1,H2])into(t,[0,0,0,1]);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,120)});size();pos=posT;

/* ---------- hands ---------- */
const ptr={x:0,y:0,on:false,down:false,vx:0,vy:0};let ray=()=>[0,0,-1],eye=[0,0,5],hit=[.5,.5,.02,0];
const mv=e=>{ptr.vx=e.clientX-ptr.x;ptr.vy=e.clientY-ptr.y;ptr.x=e.clientX;ptr.y=e.clientY;ptr.on=true};
const near=()=>{const d=ray(ptr.x,ptr.y);let b=null,m=.05;for(let k=0;k<N;k++){const a=k*3,x=P[a]-eye[0],y=P[a+1]-eye[1],z=P[a+2]-eye[2],t=x*d[0]+y*d[1]+z*d[2];if(t<0)continue;const s=(x-d[0]*t)**2+(y-d[1]*t)**2+(z-d[2]*t)**2;if(s<m){m=s;b={k,t}}}return b};
cv.addEventListener('pointermove',e=>{mv(e);if(calm)return;const d=ray(ptr.x,ptr.y);if(grab){const t=grab.t;grab.x=eye[0]+d[0]*t;grab.y=Math.max(eye[1]+d[1]*t,S.ground+.03);grab.z=eye[2]+d[2]*t+.12}else{const sp=Math.hypot(ptr.vx,ptr.vy);if(sp>3){const b=near();if(b&&puffs.length<4){const a=b.k*3,s=Math.min(1,sp/40)*16;puffs.push({x:P[a],y:P[a+1],z:P[a+2],vx:clamp(ptr.vx*.5,-12,12),vy:clamp(-ptr.vy*.35,-8,8),vz:-s*.75,l:.3})}splash(d,.05)}}});
const splash=(d,a)=>{if(d[1]<-.02){const t=(eye[1]-WL)/-d[1],x=eye[0]+d[0]*t,z=eye[2]+d[2]*t;if(Math.abs(x)<2.5&&Math.abs(z)<2.5)hit=[x/5.2+.5,z/5.2+.5,.011,a]}};
cv.addEventListener('pointerdown',e=>{mv(e);ptr.down=true;const b=near(),d=ray(ptr.x,ptr.y);splash(d,.35);if(b){const a=b.k*3,v=[];for(let k=NX;k<N;k++){const c=k*3,x=P[c]-P[a],y=P[c+1]-P[a+1],z=P[c+2]-P[a+2],r=x*x+y*y+z*z;if(r<.016)v.push([k,.55*Math.exp(-r*120),x*.7,y*.7,z*.7])}grab={v,t:b.t,x:P[a],y:P[a+1],z:P[a+2]};if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';root.classList.add('held')}});
const up=()=>{grab=null;ptr.down=false;cv.style.cursor=''};for(const e of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(e,up);cv.addEventListener('pointerleave',()=>ptr.on=false);

/* ---------- order form talks to the cloth through this ---------- */
const st={tint:[.93,.92,.88],tintT:[.93,.92,.88],cnt:300,cntT:300,name:0,nameT:0};
window.Mihi={tint:h=>st.tintT=hex(h).map(x=>x*.97),count:n=>st.cntT=n,len:m=>CLt=m,name:s=>{if(s)paintName(s);st.nameT=s?1:0}};

/* ---------- frame ---------- */
let blow=0,tilt=0,rest0=null;addEventListener('deviceorientation',e=>{if(e.gamma===null)return;const g=clamp(e.gamma,-60,60);if(rest0===null)rest0=g;rest0+=(g-rest0)*.012;tilt=clamp((g-rest0)/26,-1,1)});
const mix3=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));let last=0,tm=Q.has('t')?+Q.get('t'):0,acc=0,ema=0,busy=0,since=0,frames=0,ringR=9,lay=0,macro=0,topY=1.45,topZ=0,topS=.84,gr=0,fly=0;const bar=document.getElementById('bar');
function frame(now){requestAnimationFrame(frame);const gap=(now-last)/1000,raw=clamp(gap,0,.25);last=now;if(document.hidden)return;if(covered&&frames>30)return;frames++;const dt=Math.min(raw,1/30);tm+=dt;pos+=(posT-pos)*(calm?1:1-Math.exp(-dt*5.5));if(Math.abs(posT-pos)<1e-4)pos=posT;
 // quality follows the real frame time
 if(!q0&&frames>12&&gap<.6){ema=ema?ema*.86+raw*.14:raw;since+=raw;if(since>.6){if(ema>1/48&&busy>.42*ema&&slow<3){/* the processor is the slow part: fewer sums, same picture */slow++;since=0;ema=0}else if(ema>1/45){if(ms&&ema<1/30){ms=0;size();since=0}else if(scale>low){ms=0;scale=Math.max(low,scale*clamp(Math.sqrt(1/56/ema),.5,.86));size();since=0}ema=0}else if(ema<1/90&&scale<maxS&&since>5&&frames<900){scale=Math.min(maxS,scale*1.12);size();since=0;ema=0}}}
 const i=Math.min(4,Math.floor(pos)),f=sst(0,1,pos-i),a=C[i],b=C[i+1],w=C.map((_,k)=>k===i?1-f:k===i+1?f:0),L=(k)=>lerp(a[k],b[k],f),L3=k=>mix3(a[k],b[k],f);
 // hold the top edge where this place needs it
 const tall=W/H<.86,wide=k=>tall&&k===0?.44:C[k].top[2];let ty=lerp(a.top[0],b.top[0],f);let tz=lerp(a.top[1],b.top[1],f),ts=lerp(wide(i),wide(i+1),f);
 const rq=qs[2],w2=w[2];if(w2>0){const pull=lerp(.62,1.78,sst(.12,1,rq));ty=lerp(ty,pull,sst(.25,1,w2)*(pos<2?1:1));if(pos>2)ty=lerp(b.top[0],1.78,w2);if(w2>.0&&pos>2)ty+=.0}
 const rt=dt*(calm?20:3.4);topY+=(ty-topY)*(1-Math.exp(-rt));topZ+=(tz-topZ)*(1-Math.exp(-rt));topS+=(ts-topS)*(1-Math.exp(-rt));
 const rTarget=w2>.02?lerp(1.25,.072,sst(.35,.95,w2)):9;ringR=rTarget>5?9:ringR>5?rTarget:ringR+(rTarget-ringR)*(1-Math.exp(-dt*4));
 S.ringR=ringR;S.ringY=.26;S.drag=.9985-.05*w[4]-.012*w[3];S.flow=w[3];S.lay=pos>2?(w[3]+w[4])*.011:0;S.lz=topZ;gr+=(sst(.35,1,w[4])-gr)*(1-Math.exp(-dt*2.4));S.bump=gr;S.wind=mix3(a.w,b.w,f);if(window.PHONE&&!calm){/* the page's own movement is the wind, and so is the hand that tilts the phone */const v=clamp((posT-pos)*9,-3.4,3.4);blow+=(v-blow)*(1-Math.exp(-dt*4));const k=1-w[3]-w[4];S.wind[2]+=blow*k;S.wind[0]+=(blow*.35+tilt*2.2)*k}S.gust=calm?.35:1;S.wet=sst(.2,1,w[3]);CL+=(CLt*lerp(1,1,0)-CL)*(1-Math.exp(-dt*1.6));
 for(let k=0;k<NX;k++){const u=k/(NX-1),c=k*3;let x=(u-.5)*CW*topS,z=topZ+.045*Math.sin(u*46)*(1-w[3]-w[4]*.8)+.02*Math.sin(u*19+1);if(ringR<2){const m=ringR*.8+.60*Math.pow(Math.abs(topY-S.ringY),1.12);const s=Math.min(1,m/(Math.abs(CW*topS*.5)));x*=s;z*=s}TG[c]+=(x-TG[c])*(frames<3?1:.35);TG[c+1]=topY+(w[3]?.012*Math.sin(tm*2+u*7)*w[3]:0)-.02*Math.sin(u*PI)*(1-w[3]);TG[c+2]+=(z-TG[c+2])*(frames<3?1:.35)}
 // steps go in pairs, one sweep down and one back up, so the cloth never shivers
 const js0=performance.now(),hs=[lo?1/360:1/480,1/260,1/200,1/160][weak?Math.max(1,slow):slow];acc=Math.min(acc+dt,1/28);if(acc>=2*hs)forces(tm,1/hs);while(acc>=2*hs){step(hs,tm);step(hs,tm);acc-=2*hs}
 // seen from a few centimetres every shiver is an earthquake: up close the drawn cloth follows the real one slowly
 const hold=macro<.01||frames<4?1:1-Math.exp(-dt*lerp(40,1.1,Math.pow(macro,.35)));
 for(let k=0;k<N;k++){const a=k*3,b=k*4;SP[k]=(Math.abs(PV[a]-P[a])+Math.abs(PV[a+1]-P[a+1])+Math.abs(PV[a+2]-P[a+2]))/dt;PV[a]=P[a];PV[a+1]=P[a+1];PV[a+2]=P[a+2];TP[b]+=(P[a]-TP[b])*hold;TP[b+1]+=(P[a+1]-TP[b+1])*hold;TP[b+2]+=(P[a+2]-TP[b+2])*hold}busy=busy*.86+(performance.now()-js0)/1000*.14;gl.bindTexture(gl.TEXTURE_2D,pTex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NX,NY,gl.RGBA,gl.FLOAT,TP);
 // camera: rides on the cloth when it goes in close
 const fov=.558,tan=Math.tan(fov/2),fit=tall?Math.max(1,.98/(W/H)*.74):Math.max(1,1.35/(W/H));const z1=Math.exp(lerp(Math.log(1.5),Math.log(.0026),sst(.02,.80,qs[1])));const D=k=>k===1?z1:C[k].d*(k===4?Math.sqrt(fit)*(tall?1.16:1):k===0&&tall?Math.max(fit*.90,1.18):k===3&&tall?fit*.84:fit);const sp=surf(.552,.36),tg=k=>k===1?sp:C[k].t;const dist=Math.exp(lerp(Math.log(D(i)),Math.log(D(i+1)),f));
 let tf=f;if(i===0)tf=sst(0,.7,f);if(i===1)tf=sst(.25,1,f);const tt=mix3(tg(i),tg(i+1),tf);let az=L('az'),el=L('el');if(!calm&&!coarse&&ptr.on&&dist>.6){fly+=((ptr.x/W-.5)*.10-fly)*(1-Math.exp(-dt*2))}if(window.PHONE&&!calm&&dist>.6)fly+=(tilt*.16-fly)*(1-Math.exp(-dt*3));az+=fly;let dr=[Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az)];const nk=sst(.9,.05,dist)*.92;macro=sst(.8,.01,dist);if(nk>0){const A0=surf(.55,.36),A1=surf(.56,.36),A2=surf(.55,.37),e1=A1.map((x,k)=>x-A0[k]),e2=A2.map((x,k)=>x-A0[k]);let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const l=Math.hypot(...n)*Math.sign(n[2]||1);dr=mix3(dr,n.map(x=>x/l),nk);const m=Math.hypot(...dr);dr=dr.map(x=>x/m)}eye=[tt[0]+dist*dr[0],Math.max(tt[1]+dist*dr[1],dist>.5?WL+.12:-9),tt[2]+dist*dr[2]];
 const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const F=nrm([tt[0]-eye[0],tt[1]-eye[1],tt[2]-eye[2]]),Rr=nrm(crs(F,[0,1,0])),U=crs(Rr,F);const asp=W/H,ox=tall?0:L('ox'),oy=tall?[.07,.10,.06,.20,.44,.36].reduce((s,x,k)=>s+x*w[k],0):L('oy');const nr=Math.max(.0004,dist*.12),fa=90,px=1/(tan*asp),py=1/tan,A=-(fa+nr)/(fa-nr),B=-2*fa*nr/(fa-nr);
 // columns of projection * rotation; positions arrive relative to the eye
 const V=new Float32Array(16);for(let c=0;c<3;c++){const vz=-F[c];V[c*4]=px*Rr[c]-ox*vz;V[c*4+1]=py*U[c]-oy*vz;V[c*4+2]=A*vz;V[c*4+3]=-vz}V[14]=B;
 const rx=Rr.map(x=>x*tan*asp),ry=U.map(x=>x*tan),rz2=F.map((x,k)=>x-rx[k]*ox-ry[k]*oy);ray=(mx,my)=>{const nx=mx/W*2-1,ny=1-my/H*2;return nrm(F.map((_,k)=>rz2[k]+rx[k]*nx+ry[k]*ny))};
 for(let k=0;k<3;k++){st.tint[k]+=(st.tintT[k]-st.tint[k])*(1-Math.exp(-dt*3))}st.cnt+=(st.cntT-st.cnt)*(1-Math.exp(-dt*3));st.name+=(st.nameT*w[5]-st.name)*(1-Math.exp(-dt*3));
 const at=k=>tall&&k===0?[.035,.150,-.988]:C[k].dir,se=mix3(at(i),at(i+1),f),sl=Math.hypot(...se);G={uEye:eye,uZen:L3('zen'),uHor:L3('hor'),uSunC:L3('sun'),uSunD:se.map(x=>x/sl),uSun:mix3(a.s,b.s,f).map((x,k)=>k||!tall?x:x*.42),uT:tm%2000,uRes:[cv.width,cv.height],uV:V,uP:pTex,uWl:WL,uMir:0};
 const zoom=dist<.35,cl={uWet:S.wet,uCnt:st.cnt,uTint:mix3(mix3([.93,.92,.88],st.tint,w[5]),[.93,.92,.88],0),uSize:[CW,CL],uButi:buti,uName:nameTex,uNm:st.name,uMo:.9};
 gl.disable(gl.DEPTH_TEST);blend(0);const wet=pos<1.6||w[3]>0||w[2]>0||w[5]>0;
 if(wet&&!zoom){for(let k=0;k<2;k++){into(H2);use(RIP,{uA:H1.t,uHit:k?[0,0,1,0]:hit});draw(QD);[H1,H2]=[H2,H1]}hit=[0,0,1,0]}
 const shOn=w[3]+w[4]>0;if(shOn){into(SH,[1,1,1,1]);blend('mul');use(CLOTH,{...cl,uMir:2,uAdd:0,uWet:0});draw(CM);blend(0)}
 const word=w[0]>0&&wordOk?{uTx:wordTex,uBox:tall?[0,.52,1.10,.55]:[0,.34,2.25,1.125],uInk:[...hex('#17345c'),w[0]*w[0]*.94]}:null;
 const world=(m)=>{gl.enable(gl.DEPTH_TEST);gl.depthMask(true);if(!zoom){use(SOLID,{uMir:m,uRing:0,uTor:[0,0,0,0]});draw(PO);if(ringR<5){use(SOLID,{uMir:m,uRing:1,uTor:[S.ringY,ringR,lerp(.004,.0135,sst(.1,.7,w2)),0]});draw(TO,1)}}if(gr>.01&&!m){gl.disable(gl.CULL_FACE);use(GRASS,{uGr:gr,uSh:SH.t});draw(GM)}gl.depthMask(false);if(word&&!zoom){blend('mix');use(WORD,{uMir:m,...word});draw(QD)}
  blend('mul');use(CLOTH,{...cl,uMir:m,uAdd:0});draw(CM);blend('add');use(CLOTH,{...cl,uMir:m,uAdd:1});draw(CM);if(w[4]>.3&&!m){blend('mix');use(DEW,{uDew:sst(.55,1,w[4])});draw(DM)}blend(0);gl.disable(gl.DEPTH_TEST);gl.depthMask(true)};
 if(!zoom&&gr<.98){into(T.M,[0,0,0,1]);G.uRes=[T.M.w,T.M.h];use(BG,{uRx:rx,uRy:ry,uRz:rz2,uMir:1});draw(QD);world(1);G.uRes=[cv.width,cv.height]}
 const main=T.S||T.R;if(soft){into(T.G,[0,0,0,1]);G.uRes=[T.G.w,T.G.h]}else into(main,[0,0,0,1]);use(BG,{uRx:rx,uRy:ry,uRz:rz2,uMir:0,uWat:L3('wat'),uGr:gr,uDeep:L('deep'),uShOn:shOn?1:0,uRip:wet?1:0,uRef:T.M.t,uSh:SH.t,uH:H1.t});draw(QD);if(soft){G.uRes=[cv.width,cv.height];into(main,[0,0,0,1]);use(COPY,{uA:T.G.t});draw(QD)}world(0);
 if(T.S){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.S.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.R.f);gl.blitFramebuffer(0,0,T.S.w,T.S.h,0,0,T.R.w,T.R.h,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
 into(T.A);use(DOWN,{uA:T.R.t,uK:[0,0,1]});draw(QD);into(T.B);use(DOWN,{uA:T.A.t,uK:[1/T.A.w,0,0]});draw(QD);into(T.A);use(DOWN,{uA:T.B.t,uK:[0,1/T.A.h,0]});draw(QD);
 into(null);use(POST,{uA:T.R.t,uB:T.A.t,uFade:1,uShp:window.PHONE?.55:0});draw(QD);gl.bindVertexArray(null);
 // dew falls off where the cloth is shaken, and forms again
 if(w[4]>.5){let ch=false;for(let k=0;k<nd;k++){const g=(Math.round(da[k*4+1]*(NY-1))*NX+Math.round(da[k*4]*(NX-1))),v=SP[g];const o=da[k*4+2];if(v>.9)da[k*4+2]=0;else if(o<d0[k])da[k*4+2]=Math.min(d0[k],o+dt*d0[k]*(window.PHONE?1.1:.35));if(o!==da[k*4+2])ch=true}if(ch){gl.bindBuffer(gl.ARRAY_BUFFER,DM.bs[1]);gl.bufferSubData(gl.ARRAY_BUFFER,0,da)}}
 if(bar&&w[1]>.02){const m=2*dist*tan*asp*(bar.offsetWidth/W)*100;bar.dataset.v=m>=1?(m>=10?Math.round(m):m.toFixed(1))+' cm':(m*10).toFixed(m*10>=1?1:2)+' mm'}
 if(window.MihiSound)MihiSound(w,S.gust);
 window.__m={pos,dist,scale,ms,ema,ringR,eye,tt,gr,topY,lo,ren:frames};if(frames===3)root.classList.add('live')}
requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
})();
