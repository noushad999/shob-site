/* Everything that changes from one clinic to the next is in this one file.
   A link can also carry a name and phone: ?n=...&nb=...&p=01...&a=...  (see banao.html) */
window.CLINIC={
 demo:true,
 name:{b:'আরাম ডেন্টাল',e:'Aram Dental'},
 area:{b:'জিগাতলা, ধানমন্ডি',e:'Zigatola, Dhanmondi'},
 address:{b:'সাতমসজিদ রোড, জিগাতলা, ঢাকা ১২০৯',e:'Satmasjid Road, Zigatola, Dhaka 1209'},
 phone:'', whatsapp:'',
 /* 24 hour clock, one row a day from Saturday; null is closed */
 hours:[[17,22],[17,22],[17,22],[17,22],[17,22],[17,21],null],
 minutes:20,
 doctors:[{n:{b:'ডাক্তারের নাম',e:'Doctor’s name'},w:{b:'বিডিএস, এফসিপিএস (উদাহরণ)',e:'BDS, FCPS (example)'},d:{b:'ইমপ্ল্যান্ট আর ক্রাউন',e:'Implants and crowns'},r:{b:'BMDC নম্বর এখানে',e:'BMDC number here'}},
          {n:{b:'ডাক্তারের নাম',e:'Doctor’s name'},w:{b:'বিডিএস, এমএস (উদাহরণ)',e:'BDS, MS (example)'},d:{b:'বাঁকা দাঁত সোজা করা',e:'Braces'},r:{b:'BMDC নম্বর এখানে',e:'BMDC number here'}}],
 /* what people walk in with. from/to in taka, visits, and the first thing that happens */
 care:[
  {k:'pain',q:{b:'ব্যথা করছে',e:'It hurts'},t:{b:'রুট ক্যানেল লাগতে পারে, ফিলিংও হতে পারে',e:'Maybe a root canal, maybe just a filling'},f:1500,o:9000,v:{b:'১ থেকে ৩ বার',e:'1 to 3 visits'},d:{b:'আগে একটা এক্স-রে। ব্যথাটা সেদিনই কমানোর চেষ্টা করি, বাকিটা পরে।',e:'An X-ray first. We try to stop the pain that day. The rest can wait.'}},
  {k:'gone',q:{b:'দাঁত নেই',e:'A tooth is missing'},t:{b:'ইমপ্ল্যান্ট, না হলে ব্রিজ',e:'An implant, or a bridge'},f:18000,o:85000,v:{b:'৩ থেকে ৫ বার',e:'3 to 5 visits'},d:{b:'হাড় কতটা আছে সেটা দেখি। হাড় কম থাকলে সোজা বলে দিই।',e:'We look at how much bone there is. If there isn’t enough, we say so.'}},
  {k:'blood',q:{b:'মাড়ি থেকে রক্ত পড়ে',e:'My gums bleed'},t:{b:'স্কেলিং',e:'A proper clean'},f:1500,o:4000,v:{b:'১ বার',e:'1 visit'},d:{b:'বেশির ভাগ সময় জমা পাথরই কারণ। তুলে দিলে সাধারণত এক সপ্তাহে রক্ত কমে আসে।',e:'It’s usually hardened plaque. Once it’s off, most gums settle in a week.'}},
  {k:'bent',q:{b:'দাঁত আঁকাবাঁকা',e:'They’re crooked'},t:{b:'ব্রেস বা অ্যালাইনার',e:'Braces or aligners'},f:45000,o:160000,v:{b:'মাসে ১ বার, দেড় থেকে দুই বছর',e:'Monthly, for 18 to 24 months'},d:{b:'আগে ছবি আর ছাঁচ নিই। কিস্তিতে দেওয়া যায়।',e:'Photographs and a mould first. You can pay monthly.'}},
  {k:'broke',q:{b:'ভেঙে গেছে',e:'One broke'},t:{b:'ফিলিং বা ক্রাউন',e:'A filling or a crown'},f:1500,o:22000,v:{b:'১ বা ২ বার',e:'1 or 2 visits'},d:{b:'ভাঙা টুকরোটা থাকলে দুধে ভিজিয়ে সঙ্গে আনুন।',e:'If you have the piece, bring it in a little milk.'}},
  {k:'stain',q:{b:'দাগ পড়ে গেছে',e:'They’re stained'},t:{b:'পলিশ বা হোয়াইটেনিং',e:'Polishing or whitening'},f:1500,o:15000,v:{b:'১ বার',e:'1 visit'},d:{b:'পান, চা আর সিগারেটের দাগ পলিশেই যায়। আগে সেটাই করে দেখি।',e:'Paan, tea and cigarettes usually polish off. We try that first.'}}],
 /* the four lines of an implant bill */
 implant:{scan:3000,screw:42000,abutment:8000,crown:15000}
};
