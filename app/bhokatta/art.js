// art.js: forty-eight paper kites, cut and pasted the way they are on the roofs: thin coloured paper, a spine and a bow
(G=>{
const PAL=[['#d81b60','#ffb300'],['#0f8b5f','#fff0cf'],['#2447a6','#e8372c'],['#6b2fa0','#ffd43b'],['#0b9aa0','#f2671f'],['#25232b','#ff5d8f'],['#f6f1e6','#d6281c'],['#7fae1f','#5a2a82'],['#ff7a1a','#1d3c8c'],['#c2185b','#e9f3ff'],['#ffcf33','#b3141f'],['#1b7fd1','#ffe9a8']];
const KIND=[['একরঙা','One Colour'],['আধাআধি','Half and Half'],['চারভাগ','Quarters'],['চোখদার','Eyes'],['চাঁদতারা','Moon and Star'],['মালাদার','Garland'],['চশমাদার','Spectacles'],['দাবাঘর','Chessboard'],['ডোরাকাটা','Stripes'],['সূর্যমুখী','Sunflower'],['মাথাল','Capped'],['লেজঝোলা','Tail Light'],['পাখা','Hand Fan'],['মাছ','Fish'],['প্রজাপতি','Butterfly'],['নকশি','Embroidered']];
const T=Math.PI*2;
function outline(c,s){c.beginPath();c.moveTo(.5*s,.02*s);c.lineTo(.985*s,.46*s);c.lineTo(.5*s,.93*s);c.lineTo(.015*s,.46*s);c.closePath()}
function paint(c,s,d){const k=d%16,p=d===3?['#e0246b','#fff3dc']:PAL[(d*5+(d>>4)*3)%12],[A,B]=p,q=PAL[(d*7+4)%12][0]===A?'#ffffff':PAL[(d*7+4)%12][0];c.clearRect(0,0,s,s);c.save();
 c.beginPath();c.moveTo(.5*s,.86*s);c.lineTo(.62*s,.995*s);c.lineTo(.5*s,.955*s);c.lineTo(.38*s,.995*s);c.closePath();c.fillStyle=d===3?'#1b2460':k===11?q:B;c.fill();
 outline(c,s);c.clip();c.fillStyle=A;c.fillRect(0,0,s,s);c.fillStyle=B;const disc=(x,y,r,f)=>{c.beginPath();c.arc(x*s,y*s,r*s,0,T);c.fillStyle=f||B;c.fill()},poly=(a,f)=>{c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x*s,y*s):c.moveTo(x*s,y*s));c.closePath();c.fillStyle=f||B;c.fill()};
 if(k===1)c.fillRect(.5*s,0,s,s);
 if(k===2){c.fillRect(.5*s,0,s,.46*s);c.fillRect(0,.46*s,.5*s,s)}
 if(k===3)for(const x of[.325,.675]){disc(x,.455,.140);disc(x+.010,.458,.084,'#1b1440');disc(x+.040,.425,.029,'#fff')}
 if(k===4){disc(.47,.43,.2);disc(.545,.395,.168,A);c.beginPath();for(let i=0;i<10;i++){const r=i%2?.03:.075,a=-Math.PI/2+i*Math.PI/5;c.lineTo((.62+r*Math.cos(a))*s,(.38+r*Math.sin(a))*s)}c.closePath();c.fillStyle=B;c.fill()}
 if(k===5)for(let i=0;i<=22;i++){const t=i/22*Math.PI;const x=.5-.36*Math.cos(t),y=.33+.36*Math.sin(t);poly([[x,y-.034],[x+.028,y],[x,y+.034],[x-.028,y]],i%2?B:q)}
 if(k===6){for(const x of[.32,.68]){disc(x,.44,.135);disc(x,.44,.092,A);disc(x,.44,.05,q)}c.fillRect(.44*s,.415*s,.12*s,.045*s)}
 if(k===7)for(let i=0;i<9;i++)for(let j=0;j<9;j++)if((i+j)%2){const w=.112;c.save();c.translate(.5*s,.46*s);c.rotate(Math.PI/4);c.fillRect((i-4.5)*w*s,(j-4.5)*w*s,w*s+.5,w*s+.5);c.restore()}
 if(k===8)for(let i=-6;i<12;i+=2)poly([[i*.09,0],[i*.09+.09,0],[i*.09+.59,1],[i*.09+.5,1]]);
 if(k===9){for(let i=0;i<18;i++){const a=i/18*T;poly([[.5+.07*Math.cos(a-.09),.44+.07*Math.sin(a-.09)],[.5+.42*Math.cos(a),.44+.42*Math.sin(a)],[.5+.07*Math.cos(a+.09),.44+.07*Math.sin(a+.09)]],i%2?B:q)}disc(.5,.44,.115,q);disc(.5,.44,.075,B)}
 if(k===10){poly([[.5,0],[.76,.255],[.24,.255]]);poly([[.5,.95],[.31,.75],[.69,.75]],q)}
 if(k===11){c.fillRect(0,.62*s,s,s);for(let i=0;i<7;i++)poly([[.29+i*.07,.62],[.36+i*.07,.62],[.325+i*.07,.70]],A);c.fillStyle=q;c.fillRect(0,.57*s,s,.05*s)}
 if(k===12)for(let i=5;i>0;i--){c.beginPath();c.moveTo(.5*s,.93*s);c.arc(.5*s,.93*s,(.13*i+.06)*s,-Math.PI*.84,-Math.PI*.16);c.closePath();c.fillStyle=i%2?B:i===2?q:A;c.fill()}
 if(k===13){c.beginPath();c.ellipse(.46*s,.45*s,.25*s,.13*s,0,0,T);c.fillStyle=B;c.fill();poly([[.66,.45],[.84,.35],[.84,.55]]);disc(.31,.42,.024,A);c.strokeStyle=A;c.lineWidth=.012*s;for(let i=0;i<4;i++){c.beginPath();c.arc((.40+i*.065)*s,.45*s,.085*s,-1,1);c.stroke()}}
 if(k===14)for(const g of[-1,1]){c.save();c.translate(.5*s,.45*s);c.scale(g,1);for(const[x,y,a,b,r,f]of[[.17,-.09,.17,.11,-.5,B],[.13,.12,.12,.085,.6,q],[.19,-.1,.07,.045,-.5,A]]){c.beginPath();c.ellipse(x*s,y*s,a*s,b*s,r,0,T);c.fillStyle=f;c.fill()}c.restore()}
 if(k===15)for(let r=1;r<5;r++){const m=r*9;for(let i=0;i<m;i++){const a=i/m*T+r*.3,x=.5+r*.09*Math.cos(a),y=.46+r*.088*Math.sin(a);disc(x,y,.0135,i%3?B:q)}if(r===3)disc(.5,.46,.05,q)}
 // glued seams, paper grain, the sticks, a thread round the edge
 c.globalAlpha=.10;c.strokeStyle='#000';c.lineWidth=.006*s;c.beginPath();c.moveTo(0,.462*s);c.lineTo(s,.462*s);c.stroke();c.globalAlpha=1;
 const R=G.Sky?G.Sky.rng(d+5):Math.random;c.lineWidth=.003*s;for(let i=0;i<150;i++){const x=R()*s,y=R()*s,a=R()*T,l=(.02+R()*.05)*s;c.strokeStyle=R()<.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.055)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y+l*.2,x+l*Math.cos(a),y+l*Math.sin(a));c.stroke()}
 c.strokeStyle='rgba(74,42,16,.86)';c.lineWidth=.017*s;c.beginPath();c.moveTo(.5*s,0);c.lineTo(.5*s,s);c.stroke();c.lineWidth=.012*s;c.beginPath();c.moveTo(.015*s,.46*s);c.quadraticCurveTo(.5*s,.0*s,.985*s,.46*s);c.stroke();c.restore();
 outline(c,s);c.strokeStyle='rgba(60,30,20,.45)';c.lineWidth=.007*s;c.stroke()}
const name=(d,en)=>KIND[d%16][en?1:0]+(d>15?(en?' ':' ')+['','২','৩'][d>>4].replace(/./,x=>en?String((d>>4)+1):x):'');
G.Art={paint,name,COUNT:48,PAL,colour:d=>d===3?'#e0246b':PAL[(d*5+(d>>4)*3)%12][0]};
})(typeof window==='undefined'?globalThis:window);
