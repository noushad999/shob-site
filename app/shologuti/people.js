// people.js: the twenty you play against, in five places. Made-up people. sees = turns looked ahead, slip = how often they take a lesser move
window.PLACES=[['পাড়া','The lane'],['স্কুলের মাঠ','School field'],['হাট','The market'],['খেয়াঘাট','The ferry ghat'],['বাড়ি','Home']];
window.PEOPLE=[
['মিঠু','Mithu','আমি কিন্তু কালই শিখলাম।','I only learned yesterday.','আবার খেলি? আবার?','Again? Again?',1,.92,500],
['টুনি','Tuni','হারলে মিঠুকে বলবে না।','If I lose, don\'t tell Mithu.','তুমি চুরি করোনি তো?','You didn\'t cheat, did you?',1,.8,400],
['পলাশ','Palash','একটু তাড়াতাড়ি করো, মা ডাকবে।','Hurry, Mum will call me.','মা ডাকছে। যাই।','Mum is calling. Bye.',1,.62,320],
['রিনা আপা','Rina Apa','আমি কিন্তু ছাড় দিই না।','I give nothing away.','ভালোই তো খেলো!','You play well!',1,.45,260],
['বাবলু','Bablu','আমার ইটের গুটি সব সময় জেতে।','My brick pieces always win.','ইটগুলো ভেজা ছিল।','The bricks were wet.',2,.55,260],
['ফার্স্ট বয় সজীব','Sajib, first boy','এটা তো অঙ্কের মতোই।','This is just like maths.','হিসাবে ভুল হয়েছে।','I made a mistake in the sum.',2,.42,220],
['গোলকিপার রনি','Roni the keeper','আমার ঘর পার হতে পারবে না।','Nothing gets past me.','গোলটা অফসাইড ছিল।','That was offside.',2,.32,200],
['দপ্তরি মজিদ ভাই','Mojid Bhai, bell ringer','ঘণ্টা পড়ার আগেই শেষ করি।','Let us finish before the bell.','ঘণ্টা পড়ে গেল।','There goes the bell.',2,.22,180],
['চায়ের দোকানের কাশেম','Kashem of the tea stall','হারলে চায়ের দাম তোমার।','Loser pays for the tea.','চা আমার তরফ থেকে।','The tea is on me.',3,.30,180],
['মাছওয়ালা হারুন','Harun the fishmonger','ইলিশের কাঁটা বাছার মতো ধৈর্য লাগে।','It takes patience, like hilsa bones.','আজ মাছও কাটল না, গুটিও না।','No luck with fish or pieces today.',3,.22,160],
['কামার নিতাই','Nitai the blacksmith','লোহা গরম থাকতেই মারি।','I strike while the iron is hot.','লোহা ঠান্ডা হয়ে গেছিল।','The iron had gone cold.',3,.14,140],
['হাটের জব্বার','Jabbar of the market','আমাকে কেউ ঠকাতে পারে না।','Nobody gets the better of me.','এই প্রথম কেউ ঠকাল।','You are the first.',4,.18,140],
['মাঝি সোনা মিয়া','Sona Mia the boatman','নদী পার হতে সময় লাগে, চালেও লাগে।','Rivers and moves both take time.','ভাটার টান ছিল।','The tide was against me.',4,.12,120],
['জেলে পরান','Poran the fisherman','জাল ফেলেছি, দেখি কে পড়ে।','The net is out. Let us see.','জালে নিজেই পড়লাম।','Caught in my own net.',4,.07,110],
['ঘাটের বুড়ো','Old man of the ghat','তোমার দাদাও আমার কাছে হেরেছে।','Your grandfather lost to me too.','দাদার শোধ নিলে।','You have avenged him.',5,.08,100],
['বাউল লালচাঁদ','Lalchand the baul','হার জিত সবই মায়া।','Winning, losing, all illusion.','মায়া কেটে গেল।','The illusion is gone.',5,.03,90],
['ছোট মামা','Chhoto Mama','হারলে এক সপ্তাহ আমার জুতা মুছবি।','Lose and you polish my shoes for a week.','জুতা আমিই মুছি।','I will polish them myself.',6,.03,80],
['বড় চাচা','Boro Chacha','চাল দিয়ে আর ফেরত হয় না।','A move made is a move made.','চশমাটা খুঁজে পাচ্ছি না।','I could not find my glasses.',6,.01,70],
['দাদা','Dada','এই ঘর আমি নিজে কেটেছি।','I scratched this board myself.','তোমাকে আর শেখানোর কিছু নেই।','I have nothing left to teach you.',7,0,60],
['নানু','Nanu','আয়, দেখি কত বড় হয়েছিস।','Come, let me see how you have grown.','আচার নিয়ে যাস।','Take some pickle with you.',30,0,60]
].map((p,i)=>({n:[p[0],p[1]],a:[p[2],p[3]],z:[p[4],p[5]],lv:{sees:p[6],slip:p[7],drop:p[8],ms:i<8?120:i<15?260:i<19?500:900}}));
