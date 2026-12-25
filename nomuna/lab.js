// lab.js: everything that belongs to one diagnostic centre. Change this file and the site is theirs.
// Prices and report hours are examples. Which cap, how much blood and how long without food are what laboratories ordinarily use:
// purple EDTA for counting cells, HbA1c and blood group; red for serum; grey fluoride for sugar; light blue citrate for clotting; black for ESR.
const LAB={
name:'নমুনা ডায়াগনস্টিক',where:'ধানমন্ডি, ঢাকা',wa:'',sample:true,               // wa: 01XXXXXXXXX makes the last button a real message. sample: say that the prices are examples
from:7,to:22,last:21,morning:10,home:{fee:200,from:7,last:10},                      // opens, closes, last blood of the day, last blood on an empty stomach
tubes:{lal:{n:'লাল ক্যাপ',ml:4,serves:12,c:'#c4202b'},beguni:{n:'বেগুনি ক্যাপ',ml:3,serves:4,c:'#6f45a0'},chai:{n:'ছাই রঙের ক্যাপ',ml:2,serves:1,c:'#8b9298'},halka:{n:'আকাশি ক্যাপ',ml:2.7,serves:3,c:'#3f9fd6'},kalo:{n:'কালো ক্যাপ',ml:1.6,serves:1,c:'#23252a'}},
// key, Bangla, what the prescription says, cap, taka, hours, hours without food, one plain line, other words people type
tests:[
['fbs','খালি পেটে সুগার','FBS','chai',200,3,8,'সকালে কিছু খাওয়ার আগের সুগার।','sugar suger glucose গ্লুকোজ ডায়াবেটিস diabetes'],
['abf','নাস্তার দুই ঘণ্টা পর সুগার','2 hrs ABF','chai',200,3,0,'নাস্তার ঠিক দুই ঘণ্টা পর রক্ত দিতে হয়।','sugar suger glucose গ্লুকোজ ডায়াবেটিস diabetes'],
['lipid','রক্তের চর্বি','Lipid Profile','lal',1200,8,10,'কোলেস্টেরল আর ট্রাইগ্লিসারাইড।','cholesterol কোলেস্টেরল লিপিড heart হার্ট'],
['creat','কিডনি কেমন চলছে','S. Creatinine','lal',400,4,0,'কিডনি রক্ত ঠিকমতো ছাঁকছে কি না।','kidney ক্রিয়েটিনিন creatinine'],
['urea','ইউরিয়া','Blood Urea','lal',400,4,0,'কিডনির আরেকটা হিসাব।','kidney কিডনি'],
['uric','ইউরিক অ্যাসিড','S. Uric Acid','lal',400,4,0,'গেঁটে বাতে বাড়ে।','gout বাত kidney'],
['elec','শরীরের লবণ','S. Electrolytes','lal',900,5,0,'সোডিয়াম, পটাশিয়াম আর ক্লোরাইড।','electrolyte ইলেকট্রোলাইট sodium potassium'],
['alt','লিভার কেমন আছে','SGPT (ALT)','lal',400,4,0,'লিভারের কোষে চোট লাগলে বাড়ে।','liver এসজিপিটি'],
['bili','জন্ডিস আছে কি না','S. Bilirubin','lal',300,4,0,'বেড়ে গেলে চোখ হলুদ দেখায়।','jaundice liver লিভার বিলিরুবিন'],
['hbs','হেপাটাইটিস বি','HBsAg','lal',500,5,0,'ভাইরাসটা রক্তে আছে কি না।','hepatitis liver লিভার'],
['tsh','থাইরয়েড','TSH','lal',800,8,0,'গলার ছোট গ্রন্থিটা কতটা কাজ করছে।','thyroid টিএসএইচ hormone হরমোন'],
['ft4','থাইরয়েডের হরমোন','FT4','lal',900,8,0,'TSH এর সাথে মিলিয়ে দেখা হয়।','thyroid hormone হরমোন'],
['ns1','ডেঙ্গু, প্রথম কদিন','Dengue NS1','lal',300,3,0,'জ্বর শুরুর প্রথম কয়েক দিনে।','dengue জ্বর jor fever এনএস১'],
['denab','ডেঙ্গু, পরের দিকে','Dengue IgG, IgM','lal',300,4,0,'জ্বরের পাঁচ দিন পেরোলে।','dengue জ্বর jor fever'],
['crp','শরীরে প্রদাহ আছে কি না','CRP','lal',600,6,0,'ইনফেকশন হলে বাড়ে।','infection ইনফেকশন জ্বর jor fever'],
['fer','শরীরে জমা আয়রন','S. Ferritin','lal',1200,12,0,'রক্ত কম হওয়ার কারণ আয়রন কি না।','iron আয়রন ferritin ফেরিটিন রক্তশূন্যতা'],
['vitd','ভিটামিন ডি','25-OH Vitamin D','lal',3500,24,0,'গায়ে রোদ কম লাগলে কমে।','vitamin d'],
['b12','ভিটামিন বি১২','Vitamin B12','lal',1500,24,0,'কমলে হাত-পা ঝিনঝিন করতে পারে।','vitamin b12'],
['hcg','মা হতে চলেছেন কি না','Beta hCG','lal',1200,6,0,'রক্তে আগেভাগেই ধরা পড়ে।','pregnancy প্রেগনেন্সি গর্ভ beta hcg'],
['pt','রক্ত জমতে কত সময়','PT, INR','halka',900,5,0,'রক্ত পাতলার ওষুধ খেলে মাপতে হয়।','inr prothrombin'],
['ddimer','রক্তে দলা','D-dimer','halka',1800,8,0,'কোথাও রক্ত জমাট বেঁধেছে কি না।','d dimer clot'],
['cbc','রক্তের সাধারণ পরীক্ষা','CBC','beguni',400,4,0,'হিমোগ্লোবিন, লাল কণা, সাদা কণা আর প্লেটলেট।','সিবিসি blood count platelet প্লেটলেট hemoglobin হিমোগ্লোবিন জ্বর jor fever dengue ডেঙ্গু রক্তশূন্যতা'],
['hba1c','তিন মাসের গড় সুগার','HbA1c','beguni',1000,8,0,'খালি পেটে আসতে হয় না।','sugar suger ডায়াবেটিস diabetes a1c এইচবিএওয়ানসি'],
['group','রক্তের গ্রুপ','Blood Group, Rh','beguni',200,2,0,'একবার জানলেই চলে।','গ্রুপ group'],
['esr','ইএসআর','ESR','kalo',200,4,0,'এক ঘণ্টায় লাল কণা কতটা নিচে নামে।','infection ইনফেকশন জ্বর'],
],
packs:[['জ্বর এসেছে','cbc ns1 crp'],['ডায়াবেটিস আছে','fbs abf hba1c creat lipid'],['চল্লিশ পেরিয়েছি','cbc fbs hba1c lipid creat alt tsh'],['মা হতে চলেছি','cbc group hbs tsh fbs'],['দুর্বল লাগে','cbc fer tsh b12 vitd'],['অপারেশনের আগে','cbc group creat elec hbs pt']],
often:'cbc fbs creat hba1c lipid tsh alt ns1',
};
(()=>{const BN='০১২৩৪৫৬৭৮৯',bn=x=>String(x).replace(/\d/g,d=>BN[d]),T={};LAB.bn=bn;LAB.tk=n=>'৳'+bn(n.toLocaleString('en-IN'));
LAB.tests=LAB.tests.map(([k,n,e,tube,tk,h,fast,line,also])=>T[k]={k,n,e,tube,tk,h,fast,line,also,red:tube==='beguni'||tube==='kalo'});LAB.by=T;LAB.packs=LAB.packs.map(([n,k])=>({n,k:k.split(' ')}));LAB.often=LAB.often.split(' ');
const H=36e5,part=h=>h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকেল':h<20?'সন্ধ্যা':'রাত',DAY=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'],zero=d=>{d=new Date(d);d.setHours(0,0,0,0);return d};
LAB.hour=h=>`${part(h)} ${bn(h%12||12)}টা`;LAB.day=(d,now)=>{const n=Math.round((zero(d)-zero(now))/864e5);return n===0?'আজ':n===1?'কাল':n===-1?'গতকাল':DAY[new Date(d).getDay()]};LAB.when=(d,now)=>LAB.day(d,now)+' '+LAB.hour(d.getHours());
LAB.isOpen=now=>now.getHours()>=LAB.from&&now.getHours()<LAB.to;
/** The hours one could come: the next five days; mornings only when the stomach must be empty, or when someone goes to the house.
    This morning counts too: whoever has not eaten since last night can come now. */
LAB.slots=(P,now,home)=>{const o=[],a=home?LAB.home.from:LAB.from,b=home?LAB.home.last:P.fast?LAB.morning:LAB.last;for(let i=0;i<5;i++)for(let h=a;h<=b;h++){const d=zero(now);d.setDate(d.getDate()+i);d.setHours(h);if(d-now<(P.fast&&i?P.fast*H:.25*H))continue;o.push(d)}return o};
/** Which tubes these tests need, how much blood, what it costs, when it is ready. give: the hour the blood is given; without it, the first hour possible. */
LAB.plan=(keys,now=new Date(),give,home)=>{const L=keys.map(k=>T[k]).filter(Boolean),n={},tubes=[];for(const t of L)(n[t.tube]=n[t.tube]||[]).push(t);for(const c of['beguni','lal','chai','halka','kalo'])if(n[c]){const g=LAB.tubes[c],m=Math.ceil(n[c].length/g.serves);for(let i=0;i<m;i++)tubes.push({cap:c,ml:g.ml,for:g.serves===1?[n[c][i]]:n[c].filter((_,j)=>Math.floor(j/g.serves)===i)})}
 const P={tests:L,tubes,tk:L.reduce((a,t)=>a+t.tk,0)+(home&&L.length?LAB.home.fee:0),h:L.reduce((a,t)=>Math.max(a,t.h),0),fast:L.reduce((a,t)=>Math.max(a,t.fast),0),ml:Math.round(tubes.reduce((a,t)=>a+t.ml,0)*10)/10,twice:L.includes(T.fbs)&&L.includes(T.abf)};
 const s=LAB.slots(P,now,home);P.give=give&&s.some(x=>+x===+give)?give:s[0];P.slots=s;if(P.fast){P.eat=new Date(P.give-P.fast*H);P.already=P.eat<now}const d=new Date(P.give);if(P.twice)d.setHours(d.getHours()+3);let left=P.h;while(left>0){d.setHours(d.getHours()+1);if(d.getHours()>LAB.from+1&&d.getHours()<=LAB.to)left--}P.ready=d;return P};
LAB.spoon=ml=>{const s=ml/5;return s<.45?'আধা চা চামচেরও কম':s<.8?'আধা চা চামচের একটু বেশি':s<1.25?'এক চা চামচের মতো':s<1.75?'দেড় চা চামচের মতো':s<2.3?'দুই চা চামচের মতো':s<2.75?'আড়াই চা চামচের মতো':'প্রায় '+bn(Math.round(s))+' চা চামচ'};
LAB.find=q=>{const w=q.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return LAB.often.map(k=>T[k]);const f=LAB.tests.map((t,i)=>{const a=(t.n+' '+t.e).toLowerCase(),b=(a+' '+t.also+' '+t.line).toLowerCase();return{t,s:w.every(x=>b.includes(x))?(a.startsWith(w[0])||t.e.toLowerCase().startsWith(w[0])?0:w.every(x=>a.includes(x))?1:2)+i/100:9}}).filter(x=>x.s<9);return f.sort((a,b)=>a.s-b.s).map(x=>x.t)};
/** Code 128, set B: the bars every laboratory scanner reads. Gives the widths, bar first. */
const C128='212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/\d{6}/g).concat('2331112');
LAB.bars=s=>{const v=[104,...[...s].map(c=>c.charCodeAt(0)-32)];v.push(v.reduce((a,x,i)=>a+x*(i||1),0)%103,106);return v.map(x=>C128[x]).join('')};
// a named page is an offer: nothing on it may pass for that centre's own hours or address
if(typeof location!=='undefined')try{const q=new URLSearchParams(location.search),b=q.get('b'),n=b?new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))):q.get('n');/* b: a Bangla name, packed small enough for a message */if(n){LAB.name=n.slice(0,48);LAB.where='';LAB.offer=true}}catch(e){}
})();
if(typeof module!=='undefined')module.exports=LAB;
