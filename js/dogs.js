/* The dogs and their collars. Add a line to either list to add another. Never reorder them: saves remember a dog or a collar by its place. */
/* colours: a body, b legs, w paws and muzzle, e ears, t back, sad saddle, mask muzzle if different, bl blaze, iris eyes, brow spots over the eyes.
   shape (1 is normal): leg, girth, len, head, sn snout, tail thickness, curl tail over the back, stub short tail, pom tail, earS upright ear size.
   coat: s spots, ruff thick neck fur, shag long fur, fluff curls. ear: long, short, up, fold */
const COATS=[
 {n:'Biscuit',b2:'Beagle',a:'#e09a48',b:'#e8b878',w:'#fff4e0',e:'#a45a22',t:'#cf8638',sad:'#5a3a2a',ear:'long',leg:.92,girth:1.04},
 {n:'Shadow',b2:'Labrador',a:'#4f4b60',b:'#474356',w:'#6f6a80',e:'#33303f',t:'#454155',bl:'#4f4b60',ear:'short',tail:1.25,girth:1.1,head:1.04,sn:1.05},
 {n:'Domino',b2:'Dalmatian',a:'#faf6ee',b:'#f4eee4',w:'#ffffff',e:'#2b2833',s:1,leg:1.18,girth:.9,len:1.05,sn:1.06,tail:.85},
 {n:'Rusty',b2:'Shepherd',a:'#c4713c',b:'#d99a62',w:'#f7dcb8',e:'#4a2a1e',t:'#5a3322',ruff:1,ear:'up',tail:1.6,leg:1.06,sn:1.12,mask:'#5a3322',bl:'#c4713c'},
 {n:'Waffles',b2:'Corgi',a:'#e8963e',b:'#fff6e8',w:'#ffffff',e:'#d47c2a',t:'#dd8630',ear:'up',earS:1.12,leg:.55,len:1.16,girth:1.1,head:1.08,sn:.9,stub:1,solid:1},
 {n:'Dumpling',b2:'Pug',a:'#ecc48e',b:'#e6ba80',w:'#eac48f',e:'#33262a',t:'#dcae74',mask:'#33262a',bl:'#ecc48e',ear:'fold',leg:.72,len:.84,girth:1.2,head:1.14,sn:.58,curl:.82,tail:1.05,solid:1},
 {n:'Blizzard',b2:'Husky',a:'#8b93a8',b:'#f6f8fc',w:'#ffffff',e:'#4c5266',t:'#565d74',ruff:1,ear:'up',leg:1.08,girth:1.06,sn:1.02,curl:1.15,tail:1.45,iris:'#5cc4ff',brow:'#ffffff'},
 {n:'Pretzel',b2:'Dachshund',a:'#9a4a26',b:'#a85a32',w:'#d08a4e',e:'#6e2f18',t:'#8a4020',bl:'#9a4a26',mask:'#b8683a',ear:'long',leg:.5,len:1.42,girth:.84,head:.94,sn:1.22,tail:.8,solid:1},
 {n:'Truffle',b2:'Poodle',a:'#f7ede6',b:'#e9cfc4',w:'#f3ded4',e:'#efe0d8',t:'#eaddd6',mask:'#ecd3c8',bl:'#f7ede6',fluff:1,pom:1,ear:'long',leg:1.16,girth:.82,sn:1.12,tail:.7,solid:1},
 {n:'Honey',b2:'Golden retriever',a:'#eaa94e',b:'#f3c47a',w:'#ffe6b8',e:'#cf8a35',t:'#dd9a40',mask:'#f6cd8c',bl:'#eaa94e',shag:1,ear:'long',tail:1.75,girth:1.08,leg:1.02,sn:1.05},
 {n:'Peanut',b2:'Chihuahua',a:'#d9a066',b:'#e6b985',w:'#fff0d8',e:'#b97a44',t:'#cb9058',ear:'up',earS:1.24,leg:.92,len:.8,girth:.76,head:1.2,sn:.7,tail:.75,brow:'#fff0d8'},
 {n:'Comet',b2:'Greyhound',a:'#7d8aa0',b:'#8995aa',w:'#e8edf4',e:'#5f6b80',t:'#717e94',mask:'#94a0b4',bl:'#e8edf4',ear:'fold',leg:1.32,len:1.18,girth:.72,head:.86,sn:1.34,tail:.62,solid:1}];
/* c colours. pat: plain, stripe, check, bow. trim: dots, stud, gems, flower, flame, fluff, bandana. tag: a colour, bell, star, heart, bolt or none.
   fx: the trail it leaves (js/scene.js draws it). get: [what to count, how many], or nothing if it is free. say: how to earn it */
const COLLARS=[
 null,
 {n:'Red',c:['#e0342c'],pat:'plain'},
 {n:'Blue',c:['#2f9fe0'],pat:'plain'},
 {n:'Green',c:['#3fa05a'],pat:'plain'},
 {n:'Candy',c:['#ff5f8f','#ffffff'],pat:'stripe',tag:'heart',get:['level',3],say:'Finish level 3'},
 {n:'Checkers',c:['#2a1f2e','#fff3dc'],pat:'check',tag:'#e2452b',get:['level',6],say:'Finish level 6'},
 {n:'Polka dot',c:['#7a48c8','#ffe45c'],trim:'dots',fat:1.15,get:['level',10],say:'Finish level 10'},
 {n:'Bandana',c:['#d9362c','#fff3dc'],trim:'bandana',tag:'none',get:['level',15],say:'Finish level 15'},
 {n:'Night light',c:['#7dffb0'],pat:'plain',lit:1,tag:'#eafff2',fx:'glow',get:['level',22],say:'Finish level 22',does:'Glows, and lights up the dark'},
 {n:'Thunder',c:['#3b3f78','#ffee58'],pat:'stripe',tag:'bolt',fx:'spark',get:['level',47],say:'Finish level 47',does:'Crackles with sparks'},
 {n:'Royal',c:['#ffc93c'],trim:'gems',fat:1.15,tag:'star',fx:'gold',get:['level',50],say:'Finish level 50',does:'Leaves a trail of gold'},
 {n:'Flame',c:['#c22a14','#ff7a2c'],pat:'stripe',trim:'flame',tag:'#ffb83c',fx:'flame',get:['boost',20],say:'Boost past an owner 20 times',does:'Burning tracks when you boost'},
 {n:'Smokestack',c:['#4a4656','#8c879c'],pat:'stripe',trim:'stud',fx:'smoke',get:['door',10],say:'Burst through 10 shut doors',does:'Trails smoke, more when you boost'},
 {n:'Punk',c:['#1f1a26'],trim:'stud',fat:1.15,tag:'#e6ecf6',get:['smash',50],say:'Smash 50 breakables'},
 {n:'Jingle bell',c:['#c92a3a','#2f8f4e'],pat:'stripe',tag:'bell',fx:'note',get:['treat',25],say:'Eat 25 treats',does:'Leaves music notes'},
 {n:'Flower chain',c:['#4f9d55','#ff8fb0','#ffffff','#b98cff'],trim:'flower',tag:'none',fx:'petal',get:['spin',20],say:'Finish 20 zoomies spins',does:'Scatters petals'},
 {n:'Bubble bath',c:['#8fe0f5','#ffffff'],pat:'check',tag:'#d9f7ff',fx:'bubble',get:['soak',30],say:'Get wet or muddy 30 times',does:'Blows bubbles'},
 {n:'Rainbow',c:['#ff4d5e','#ff9a3c','#ffe45c','#5fd068','#4aa8ff','#a06bff'],pat:'stripe',tag:'star',fx:'rainbow',get:['x5',15],say:'Reach the x5 multiplier 15 times',does:'Paints a rainbow behind you'},
 {n:'Stardust',c:['#2b2f6e','#cfd6ff'],trim:'dots',tag:'star',fx:'star',get:['clean',10],say:'Finish 10 levels with no bonks',does:'Sheds stars'},
 {n:'Feather boa',c:['#ffffff','#ffe3ef','#e9ecff'],trim:'fluff',tag:'none',fx:'feather',get:['perch',30],say:'Jump on beds and sofas 30 times',does:'Drops feathers, lots when you land'},
 {n:'Sweetheart',c:['#ff7aa8','#ffd0e0'],pat:'bow',trim:'dots',tag:'heart',fx:'heart',get:['dodge',30],say:'Dodge 30 dives',does:'Leaves little hearts'}];
