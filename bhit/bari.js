// bari.js: one building. What is done in which month, and which share of the price falls due when that work is done.
// Everything here is an example: a developer puts in their own plot, months, flats and terms.
const BARI={name:'ভিত',full:'ভিত রিয়েল এস্টেট',house:'হিজলতলা',where:'রোড ৭, ধানমন্ডি',land:'৫ কাঠা',from:[2026,0],last:28,wa:'',
flats:{a:{n:'পশ্চিম পাশ',sft:1480,bed:3},b:{n:'পূর্ব পাশ',sft:1420,bed:3}},rate:9500,rise:75,park:500000,                 // taka a square foot on the first floor, and more for every floor up; one car
sold:['1a','1b','2a','3b','4a','5b','7a'],
// month, what the street sees, one line, share of the price in per cent
work:[[0,'খালি জমি','এখানেই উঠবে দশ তলা। নিচে নামুন, মাস এগোবে।',10,'বুকিং'],[1,'পাইলিং','মাটির ৬০ ফুট নিচে খুঁটি যাচ্ছে।',0],[2,'পাইলিং শেষ','যে খুঁটি আর দেখা যাবে না, তার ছবি আপনার কাছে থাকবে।',0],[3,'মাটি কাটা','ভিতের জায়গা বেরোচ্ছে।',0],[4,'ভিত ঢালাই','সবচেয়ে দরকারি দিন। এসে দাঁড়িয়ে দেখুন।',10,'ভিত'],[5,'নিচতলা','কলাম উঠছে, গাড়ি থাকবে এখানে।',0],
...Array.from({length:10},(_,i)=>[6+i,i===9?'শেষ ছাদ':['এক','দুই','তিন','চার','পাঁচ','ছয়','সাত','আট','নয়'][i]+' তলার ছাদ',['আজ ঢালাই। তিন সপ্তাহ পানি দেওয়া চলবে।','এক মাসে এক ছাদ, এই তাল।','নিচের বাঁশগুলো ছাদ শক্ত হওয়া পর্যন্ত থাকবে।','ঢালাইয়ের আগে রডের ছবি যায় আপনার ফোনে।','বাইরে বাঁশের ভারা, নিচে ইটের দেয়াল শুরু।','অর্ধেক পথ পেরিয়ে গেছে।','বৃষ্টি হলে ঢালাই পেছায়, সেটাও লেখা থাকে।','এখান থেকে লেক দেখা যায়।','আর একটা বাকি।','কাঠামো শেষ। মিষ্টির দিন।'][i],4,'ছাদ']),
[16,'ছাদের দেয়াল','উপরে পানির ট্যাংকের ঘর।',0],[17,'ইটের দেয়াল','আপনার ঘরগুলো আলাদা হচ্ছে।',0],[18,'ইট শেষ','দেয়াল বদলাতে চাইলে এটাই শেষ মাস।',10,'দেয়াল'],[19,'প্লাস্টার','উপর থেকে নিচে নামছে।',0],[20,'প্লাস্টার শেষ','পাইপ আর তার এখন দেয়ালের ভেতরে।',10,'প্লাস্টার'],[21,'রং শুরু','উপরের তলা আগে।',0],[22,'জানালা','কাচ বসছে, ভারা খুলছে।',0],[23,'ভারা নামছে','বাড়িটা প্রথমবার দেখা যাচ্ছে।',0],[24,'রং শেষ','টাইলস, দরজা, রান্নাঘর।',10,'রং আর জানালা'],[25,'লিফট','পরীক্ষা চলছে।',0],[26,'বারান্দায় গাছ','প্রতি বারান্দায় টব দেওয়া থাকে।',0],[27,'মিটার আর পানি','নিজের নামে মিটার।',0],[28,'চাবি','বেড়া খুলে গেল।',10,'চাবি']]};
(()=>{const BN='০১২৩৪৫৬৭৮৯';BARI.bn=x=>String(x).replace(/\d/g,d=>BN[d]);BARI.tk=n=>'৳'+BARI.bn(Math.round(n).toLocaleString('en-IN'));BARI.short=n=>n>=1e7?BARI.bn((n/1e7).toFixed(2).replace(/\.?0+$/,''))+' কোটি':BARI.bn((n/1e5).toFixed(1).replace(/\.0$/,''))+' লাখ';
const MO=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];BARI.month=m=>{const k=BARI.from[1]+m;return MO[k%12]+' '+BARI.bn(BARI.from[0]+Math.floor(k/12))};
/** price of a flat: floor 1..9, side a or b */
BARI.price=(f,s,car=true)=>Math.round((BARI.flats[s].sft*(BARI.rate+(f-1)*BARI.rise)+(car?BARI.park:0))/1000)*1000;
/** what has been done and what has been paid by month m. The last share takes the rounding, so the sum is always the price. */
BARI.at=(m,price)=>{const w=BARI.work.filter(x=>x[0]<=m),now=w[w.length-1],P=BARI.pay(price),paid=P.filter(x=>x.m<=m).reduce((a,x)=>a+x.tk,0);return{now,paid,left:price-paid,share:w.reduce((a,x)=>a+x[3],0),due:P.find(x=>x.m===m)||null,next:P.find(x=>x.m>m)||null}};
BARI.pay=price=>{const L=BARI.work.filter(x=>x[3]).map(x=>({m:x[0],what:x[4]==='ছাদ'?x[1]:x[4],pc:x[3],tk:Math.round(price*x[3]/100/1000)*1000}));L[L.length-1].tk+=price-L.reduce((a,x)=>a+x.tk,0);return L};
BARI.free=(f,s)=>!BARI.sold.includes(f+s);
// a page made in a company's name is an offer: the example house and street must not pass for theirs
if(typeof location!=='undefined')try{const q=new URLSearchParams(location.search),b=q.get('b'),n=b?new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))):q.get('n');if(n){BARI.full=n.slice(0,48);BARI.house='নমুনা বাড়ি';BARI.where='উদাহরণ ঠিকানা';BARI.offer=true}}catch(e){}})();
if(typeof module!=='undefined')module.exports=BARI;
