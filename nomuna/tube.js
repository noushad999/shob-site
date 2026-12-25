// tube.js: blood tubes and the wheel that spins them. The glass, the caps and the wheel are photographs of models; the blood is worked out
// for every dot of the screen: how far the light travels through it decides its colour, gravity decides its surface, and what ran up
// the wall runs down again. All lengths are centimetres of a real 13 x 75 mm tube.
'use strict';
const Lab=(()=>{
const R=.55,CAPS=['beguni','lal','chai','halka','kalo'],CZ=4.2,FW=2.4,FH=10;
const VS=`attribute vec2 p;uniform vec2 uV,uO,uC,uS;uniform float uK;varying vec2 v;void main(){v=p*uS;vec2 d=vec2(uC.x*v.x+uC.y*v.y,uC.x*v.y-uC.y*v.x)*uK;gl_Position=vec4((uO.x+d.x)/uV.x*2.-1.,1.-(uO.y-d.y)/uV.y*2.,0.,1.);}`;
const FS=`precision highp float;varying vec2 v;uniform sampler2D uG,uP;uniform vec3 uBg;uniform vec3 uCap;uniform vec2 uD;uniform float uH,uT,uW2,uW3,uSep,uClot,uA,uL,uR,uWet,uPack,uSh,uGl,uF;
const float RI=.55,RO=.65,LN=7.3,CZ=4.2,TE=.158384,CE=.987688;
float sq(float x){return x*x;}float hs(float n){return fract(sin(n*91.345)*47453.5453);}float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f);}
void stuff(float z,out vec3 ab,out vec3 sc){vec3 bA=vec3(2.1,16.,17.),bS=vec3(.330,.014,.026),pA=vec3(.05,.23,1.02),pS=vec3(.10,.075,.022),cA=vec3(3.2,19.,20.),cS=vec3(.235,.008,.016);
 float zi=mix(uH+1.5,uPack,smoothstep(0.,1.,uSep)),e=mix(.6,.016,smoothstep(.15,1.,uSep)),q=smoothstep(zi-e,zi+e,z);ab=mix(mix(bA,cA,uSep),pA,q);sc=mix(mix(bS,cS,uSep),pS,q);
 float b=smoothstep(.75,1.,uSep)*(1.-uClot)*smoothstep(zi-.03,zi-.005,z)*smoothstep(zi+.085,zi+.055,z);ab=mix(ab,vec3(6.,6.6,7.8),b*b*b);sc=mix(sc,vec3(1.28,1.17,.98),b);}
void main(){float X=v.x,Zp=CZ+v.y/CE;vec3 t=vec3(1.),L=vec3(0.);
 // the light that has gone through the tube, lying on the paper behind it
 vec2 q=v-uD;float sz=CZ+q.y/CE,sx=q.x,al=smoothstep(-.35,.55,sz)*smoothstep(LN+1.5,LN+.8,sz),sd=al*exp(-sq(sx/.60)*sq(sx/.60)*.8-sq(sx/.9));vec3 sA,sS;stuff(clamp(sz,.05,LN),sA,sS);float wd=smoothstep(.30,-.30,sz-uH-sx*uT);
 vec3 ps=mix(vec3(.90),exp(-sA*.46),wd);ps=mix(ps,vec3(.55),smoothstep(LN-1.,LN-.6,sz));vec3 sh=mix(vec3(1.),mix(vec3(.80),ps,.55),sd*.56)+exp(-sA*.30)*wd*al*exp(-sq(sx+.03)*30.)*.10;sh=min(sh,1.);
 // the empty tube has been photographed three ways: what it mirrors when empty, what its front alone mirrors, and what it lets by
 vec2 uv=vec2(v.x/2.4+.5,.5-v.y/10.);float in2=step(abs(v.x),1.2)*step(abs(v.y),5.),ux=clamp(uv.x,.006,.994)/3.;float gb=texture2D(uG,vec2(ux,uv.y)).g*in2*uGl,gd=texture2D(uG,vec2(ux+.33333,uv.y)).g*in2*uGl,T=mix(1.,texture2D(uG,vec2(ux+.66667,uv.y)).g,in2*uGl);
 // blood. The wall magnifies, so it seems to reach the outer edge of the glass
 float dy=min(0.,v.y-(RO-CZ)*CE),rho=length(vec2(X,dy))/RO,u=X/RO;
 if(rho<1.&&Zp<LN-.62){float cd=sqrt(RI*RI-sq(rho*RO/1.5)),cc=RI*sqrt(max(0.,1.-rho*rho)),hh=uH+X*(RI/RO)*uT+uW2*cos(3.14159*u)+uW3*sin(4.712*u)+.075*exp(-(1.-abs(u))*RO/.05),y0=(Zp-hh)/TE,ch=max(0.,cd-max(-cd,y0))/CE;vec3 A,Sc;stuff(Zp,A,Sc);float ed=smoothstep(1.,.93,rho);
  if(ch>0.){float lit=.50+.62*exp(-sq((X+.27)/.21))+.16*exp(-sq((X-.44)/.13));t*=mix(vec3(1.),exp(-A*ch),ed);L+=Sc*(1.-exp(-ch*5.))*lit*ed;
   float sf=step(-cc,y0)*step(y0,cc),fr=exp(-abs(y0+cc)*TE/.022),bk=exp(-abs(y0-cc)*TE/.018);L=mix(L,L*.80,sf*ed);L+=sf*ed*(vec3(.030,.028,.027)+vec3(.115,.105,.10)*exp(-sq((X+.20-y0*.25)/.13))+fr*(Sc*.55+vec3(.10,.08,.07))+bk*vec3(.05,.035,.03));}
  // what is still running down the wall
  float wh=mix(uL,uR,u*.5+.5);if(uWet>.01&&Zp<wh&&Zp>hh-.05){float k=clamp((Zp-hh)/max(.06,wh-hh),0.,1.),st=.30+.70*ns(X*24.+3.)*(.5+.5*ns(X*8.+Zp*.6)),d=.075*uWet*(1.-k*k)*st*smoothstep(0.,.12,(wh-Zp)+.06*ns(X*28.))*ed;vec3 fA,fS;stuff(max(.05,uH-.05),fA,fS);t*=exp(-fA*d);L+=fS*.35*(1.-exp(-d*26.));}}
 L=L*(1.-gd)+gd+max(0.,gb-gd)*t;t*=T;
 vec4 ca=texture2D(uP,vec2((uCap.x+clamp(uv.x,.006,.994))*.2,uv.y/.34)),cb=texture2D(uP,vec2((uCap.y+clamp(uv.x,.006,.994))*.2,uv.y/.34));vec4 cp=mix(vec4(ca.rgb*ca.a,ca.a),vec4(cb.rgb*cb.a,cb.a),uCap.z)*step(uv.y,.338)*in2*uGl;
 float a=1.-min(t.r,min(t.g,t.b));vec3 col=L+(t-(1.-a))*uBg;sh=mix(vec3(1.),sh,uSh);float sa=1.-min(sh.r,min(sh.g,sh.b));vec3 sc=(sh-(1.-sa))*uBg;
 col+=sc*(1.-a);a+=sa*(1.-a);col=cp.rgb+col*(1.-cp.a);a=cp.a+a*(1.-cp.a);
 // so close that the glass is gone: three plain colours, the same as the page's own
 if(uF>0.){vec3 F=mix(mix(vec3(.557,.059,.102),vec3(.941,.902,.816),smoothstep(uPack-.0205,uPack-.0145,Zp)),vec3(.922,.773,.388),smoothstep(uPack+.067,uPack+.073,Zp));col=mix(col,F,uF);a=mix(a,1.,uF);}gl_FragColor=vec4(col,a)*uA;}`;
// the wheel: one still photograph of it, turned; when it turns fast, many of them laid over each other, as an eye would see it
const DS=`precision highp float;varying vec2 v;uniform sampler2D uQ;uniform float uAng,uBl,uSep,uA,uLt;float hs(vec2 p){return fract(sin(dot(p,vec2(12.989,78.233)))*43758.545);}
void main(){float r=length(v);if(r>15.86){gl_FragColor=vec4(0.);return;}vec3 c=vec3(0.);float j=hs(gl_FragCoord.xy)-.5;for(int i=0;i<NS;i++){float a=uAng+((float(i)+.5+j)/float(NS)-.5)*uBl,s=sin(a),k=cos(a);vec2 q=vec2(k*v.x+s*v.y,k*v.y-s*v.x)/32.+.5;q.y=1.-q.y;vec2 h=clamp(q,.002,.998)*vec2(.5,1.);c+=mix(texture2D(uQ,h).rgb,texture2D(uQ,h+vec2(.5,0.)).rgb,uSep);}c/=float(NS);
 float th=atan(v.y,v.x),f=clamp(uBl*3.,0.,1.),w=pow(max(0.,cos(th-2.35)),14.)*.55+pow(max(0.,cos(th+.79)),22.)*.34+pow(max(0.,cos(th-.5)),50.)*.16;c*=mix(1.,.80,f);c+=c*w*f*1.5+vec3(.95,.97,1.)*w*f*.055*smoothstep(15.8,12.,r);float a=smoothstep(15.86,15.78,r);gl_FragColor=vec4(c*uLt*a,a)*uA;}`;
function make(cv,o={}){const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!gl)return null;const base=o.base||'pic/';
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},prog=(f,names)=>{const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(P));const U={P};for(const n of names.split(' '))U[n]=gl.getUniformLocation(P,n);return U};
 const T=prog(FS,'uV uO uC uS uK uG uP uBg uCap uD uH uT uW2 uW3 uSep uClot uA uL uR uWet uPack uSh uGl uF');let Q=null;
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const has=[0,0,0],tex=(i,u)=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);has[i]=1;ok()};m.onerror=no;m.src=base+u});
 const loaded=Promise.all([tex(0,'glass.webp'),tex(1,'caps.webp')]);let W=0,H=0,cur=null;const use=U=>{if(cur!==U){gl.useProgram(U.P);cur=U}gl.uniform2f(U.uV,W,H)};
 return{gl,loaded,get ready(){return has[0]&&has[1]},get wheelReady(){return has[2]},wheel(){return tex(2,'wheel.webp').then(()=>{Q=Q||prog(DS.replace('varying','\n#define NS '+(o.turns||16)+'\nvarying'),'uV uO uC uS uK uQ uAng uBl uSep uA uLt')})},size(w,h,d){W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height)},clear(){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)},
  // x, y: the middle of the wheel in page pixels. k: pixels in a centimetre
  disc(q){if(!has[2])return;if(!Q)return;use(Q);gl.uniform1i(Q.uQ,2);gl.uniform2f(Q.uO,q.x,q.y);gl.uniform2f(Q.uC,1,0);gl.uniform2f(Q.uS,16,16);gl.uniform1f(Q.uK,q.k);gl.uniform1f(Q.uAng,q.ang);gl.uniform1f(Q.uBl,q.blur);gl.uniform1f(Q.uSep,q.sep);gl.uniform1f(Q.uA,q.a);gl.uniform1f(Q.uLt,q.light);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
  // x, y: the middle of the tube. turn: radians, clockwise. cap, cap2, mix: one cap changing into another. glass: 0 leaves only the blood
  draw(q){const U=T,L=q.l,c=Math.cos(q.turn||0),s=Math.sin(q.turn||0),g=q.glass===undefined?1:q.glass,big=q.wide||0,dx=.92,dy=-.34;use(U);gl.uniform1i(U.uG,0);gl.uniform1i(U.uP,1);gl.uniform2f(U.uO,q.x,q.y);gl.uniform2f(U.uC,c,s);gl.uniform2f(U.uS,2.35,5.35);gl.uniform1f(U.uK,q.k);gl.uniform3fv(U.uBg,q.bg);gl.uniform2f(U.uD,dx*c-dy*s,dx*s+dy*c);
   gl.uniform3f(U.uCap,CAPS.indexOf(q.cap),CAPS.indexOf(q.cap2||q.cap),q.mix||0);gl.uniform1f(U.uH,L.h);gl.uniform1f(U.uT,L.t);gl.uniform1f(U.uW2,L.w2);gl.uniform1f(U.uW3,L.w3);gl.uniform1f(U.uL,L.wl);gl.uniform1f(U.uR,L.wr);gl.uniform1f(U.uWet,L.wet);gl.uniform1f(U.uSep,q.sep||0);gl.uniform1f(U.uClot,q.clot||0);gl.uniform1f(U.uPack,L.pack);gl.uniform1f(U.uA,q.a===undefined?1:q.a);gl.uniform1f(U.uSh,q.shade===undefined?1:q.shade);gl.uniform1f(U.uGl,g);gl.uniform1f(U.uF,q.flat||0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}}
// the blood in one tube: how much there is, which way is down, and three waves that ring and die
const inside=(h,t)=>{let a=0;for(let i=0;i<24;i++){const x=-R+R*2*(i+.5)/24,c=Math.sqrt(R*R-x*x),b=.67-c*.98;a+=c*2*Math.max(0,Math.min(6.6,h+x*t)-b)*(R*2/24)*(h+x*t<.67?.72:1)}return a};
const level=(t,v)=>{let a=.05,b=14;for(let i=0;i<22;i++){const m=(a+b)/2;inside(m,t)<v?a=m:b=m}return(a+b)/2};
function liquid(ml){const L={ml,h:1,t:0,w2:0,w3:0,wl:0,wr:0,wet:0,pack:1},V={t:0,b:0,c:0};let lt=9,lm=-1;L.h=level(0,ml);L.wl=L.wr=L.h;L.pack=level(0,ml*.45);
 // down: which way gravity points against the tube, radians. push: how hard the hand shakes it sideways, along: up and down
 L.step=(dt,down,push=0,along=0)=>{const n=Math.max(1,Math.ceil(dt/.006)),d=dt/n,g=Math.tan(Math.max(-1.36,Math.min(1.36,down)));for(let i=0;i<n;i++){V.t+=((g-L.t)*230-V.t*6.2+push*26)*d;L.t+=V.t*d;V.b+=(-L.w2*620-V.b*5.2+along*1.6)*d;L.w2+=V.b*d;V.c+=(-L.w3*980-V.c*7+push*2.4)*d;L.w3+=V.c*d}
  const m=4.6;if(Math.abs(L.t)>m){L.t=Math.sign(L.t)*m;V.t*=-.3}L.w2=Math.max(-.2,Math.min(.2,L.w2));L.w3=Math.max(-.14,Math.min(.14,L.w3));if(Math.abs(L.t-lt)>.004||L.ml!==lm){L.h=level(L.t,L.ml);if(L.ml!==lm)L.pack=level(0,L.ml*.45);lt=L.t;lm=L.ml}
  const top=6.55,l=Math.min(top,L.h-R*L.t-L.w2),r=Math.min(top,L.h+R*L.t-L.w2),f=1-Math.exp(-dt*1.1);if(l>L.wl){L.wl=l;L.wet=1}else L.wl+=(l-L.wl)*f;if(r>L.wr){L.wr=r;L.wet=1}else L.wr+=(r-L.wr)*f;L.wet*=Math.exp(-dt*.58);return Math.abs(V.t)+Math.abs(V.b)*4+Math.abs(V.c)*4+Math.abs(g-L.t)*3+L.wet>.02};
 return L}
return{make,liquid,level,CAPS,CZ}})();
if(typeof module!=='undefined')module.exports=Lab;
