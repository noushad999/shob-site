// ashor.js: one hall. Rent, plates, booked evenings and lamp colours. All of it is an example; an owner puts in their own.
const ASHOR={name:'আসর',full:'আসর কনভেনশন হল',where:'সাতমসজিদ রোড, ধানমন্ডি',wa:'',seats:600,step:50,
// what is being held, how the card begins, the colour of the ceiling light, of the stage, how strong each lamp is: day, chandeliers, ceiling, stage, candles
fest:[{k:'holud',n:'গায়ে হলুদ',card:'আজ আমাদের বাড়িতে হলুদ',cove:'#ff9a1f',stage:'#ffc861',on:[0,.55,1.25,1,1],rent:90000},{k:'biye',n:'বিয়ে',card:'শুভ বিবাহ',cove:'#ff4d5e',stage:'#ffd9b0',on:[0,1,.95,1.15,1],rent:150000},{k:'bou',n:'বৌভাত',card:'বৌভাতের নিমন্ত্রণ',cove:'#6f8dff',stage:'#ffffff',on:[0,.9,1,1,.8],rent:150000}],
plate:[['kachchi','কাচ্চি',780],['polao','পোলাও, রোস্ট',690],['none','খাবার আমরা আনব',0]],park:60,
// evenings already taken: day of the year, so the example never runs out
busy:d=>{const n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),w=d.getDay();return w===5?Math.floor(n/7)%5<3:w===4||w===6?n%5<2:n%11===0}};
(()=>{const BN='০১২৩৪৫৬৭৮৯';ASHOR.bn=x=>String(x).replace(/\d/g,d=>BN[d]);ASHOR.tk=n=>'৳'+ASHOR.bn(Math.round(n).toLocaleString('en-IN'));ASHOR.MO='জানুয়ারি ফেব্রুয়ারি মার্চ এপ্রিল মে জুন জুলাই আগস্ট সেপ্টেম্বর অক্টোবর নভেম্বর ডিসেম্বর'.split(' ');ASHOR.DAY=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
ASHOR.date=d=>`${ASHOR.DAY[d.getDay()]}, ${ASHOR.bn(d.getDate())} ${ASHOR.MO[d.getMonth()]} ${ASHOR.bn(d.getFullYear())}`;
/** what the evening costs: the hall, and a plate for everyone */
ASHOR.sum=(f,n,p)=>{const F=ASHOR.fest.find(x=>x.k===f),P=ASHOR.plate.find(x=>x[0]===p);return{hall:F.rent,food:P[2]*n,all:F.rent+P[2]*n,tables:Math.ceil(n/10)}};
/** which photographed seating stands for n guests */
ASHOR.state=n=>Math.min(ASHOR.seats,Math.ceil(n/100)*100);
ASHOR.month=(y,m,now)=>{const o=[],a=new Date(y,m,1);for(let i=0;i<a.getDay();i++)o.push(null);for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const x=new Date(y,m,d);o.push({d,x,off:x<=now||ASHOR.busy(x)})}return o};
// a named page is an offer to that hall: nothing on it may pass for the hall's own address
if(typeof location!=='undefined')try{const q=new URLSearchParams(location.search),b=q.get('b'),n=b?new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))):q.get('n');if(n&&n.trim()){ASHOR.name=ASHOR.full=n.trim().slice(0,48);ASHOR.where='';ASHOR.offer=true}}catch(e){}
})();
if(typeof module!=='undefined')module.exports=ASHOR;
