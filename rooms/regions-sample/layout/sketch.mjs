import {Cv} from './lib.mjs'; const SPR='./sprite.png';
const bands=(c,cs,h)=>cs.forEach((k,i)=>c.rect(k,0,Math.round(h*i/cs.length),c.w,Math.round(h*(i+1)/cs.length)));
// ---------- M1 neon bazaar: hub. exits: W + E at the lane, N shaft top right, lift in the middle, drop to the slum
{const c=new Cv(960,540,11),K='#06060f',F='#0d0c1c',T='#7fa0d8',St='#2a2a4c';
 bands(c,['#141447','#1b1858','#251c69','#312078','#402486','#542a92','#6b309a','#83379f','#983f9f'],540);
 // far towers, then middle towers
 for(const [x,w,y] of [[230,40,90],[285,30,40],[330,46,120],[392,34,70],[520,38,60],[575,50,110],[640,30,30],[690,44,90]])c.tower('#402e90','#382884',x,w,y,540);
 for(const [x,w,y] of [[215,52,190],[300,44,150],[372,50,210],[508,46,180],[590,40,150],[668,62,200]])c.tower('#251b62','#1c1450',x,w,y,540);
 // elevated freight line in the middle distance
 c.rect('#19134a',205,172,735,178);c.truss('#19134a',205,735,178,10);c.rect('#2d2470',540,150,700,171);c.wins(['#f0b050'],546,155,696,162,10,6,6,9,.9);
 // giant fan far behind the right gap
 c.disc('#150f3c',612,262,66);c.disc('#ff3fa6',612,262,58);c.rect('#150f3c',609,204,615,320);c.rect('#150f3c',554,259,670,265);c.disc('#150f3c',612,262,12);
 // small signs deep in the canyon
 for(const [k,x,y,w,h] of [['#2fd8f0',262,205,9,40],['#ff4fb0',318,240,9,52],['#ffc83a',352,180,8,34],['#45f0a0',296,300,20,10],['#ff5a4a',410,250,9,44],['#2fd8f0',520,300,9,46],['#ffc83a',560,330,22,10],['#ff4fb0',690,220,9,46],['#45f0a0',668,320,9,36],['#2fd8f0',650,420,9,40],['#ff4fb0',700,450,9,50]])c.sign(k,'#1a1248',x,y,x+w,y+h);
 // outer solid mass (irregular room outline) with tunnels W and E
 c.rect(K,0,0,44,278);c.rect(K,0,372,140,540);c.rect(K,44,0,230,58);c.rect(K,230,0,452,34);c.rect(K,508,0,648,46);c.rect(K,736,0,960,72);c.rect(K,916,72,960,278);c.rect(K,724,372,960,540);c.rect(K,140,490,640,540);
 c.rect('#14132a',0,278,44,360);c.rect('#14132a',916,278,960,360);c.rect('#ffd89a',20,288,25,296);c.rect('#ffd89a',934,288,939,296);
 // north shaft
 c.rect('#1a2350',648,0,736,60);c.rect('#39d0f0',652,0,654,60);c.rect('#39d0f0',730,0,732,60);
 // left building: shop below, flat above
 c.rect(F,44,58,226,360);c.rect('#151433',52,66,218,228);c.rect('#151433',52,252,218,360);
 // prosthetics boutique (lane level)
 c.rect('#5a1a5c',62,280,168,346);c.rect('#ff6ac4',62,280,168,283);for(let i=0;i<5;i++)c.rect('#e8dcf4',72+i*19,288,78+i*19,314);c.rect('#2b1236',62,322,168,360);c.rect('#ff9ad8',62,320,168,322);
 c.rect('#0b2a3c',180,288,212,360);c.rect('#2fd8f0',180,286,212,288);c.sign('#ff3fa6','#240a26',58,256,172,274);
 // upper left: club door, window, machinery
 c.rect('#2b0f18',66,158,98,228);c.rect('#ff5a4a',64,154,100,157);c.rect('#6a3a18',116,170,166,206);c.rect('#ffb860',119,173,163,203);c.rect(St,184,188,210,228);
 c.sign('#45f0a0','#08241c',128,92,214,120);
 // lift shaft, full height
 c.rect('#08081a',452,0,508,540);c.rect(St,452,0,457,540);c.rect(St,503,0,508,540);for(let y=0;y<540;y+=46){c.line('#1d1d3c',458,y,502,y+46,2);c.line('#1d1d3c',502,y,458,y+46,2)}c.rect('#b8c4e8',460,276,500,280);c.rect('#0c0c20',462,280,498,352);c.rect('#b8c4e8',460,352,500,360);c.rect('#ffc83a',460,354,500,357);
 // decks
 const D=(a,b,y,t=10)=>c.deck(T,F,a,b,y,t);
 D(0,236,360,14);D(236,330,360,6);c.truss(St,236,330,366,12);D(330,452,360,14);D(508,640,360,14);D(724,960,360,14);
 D(44,250,228,12);D(250,312,228,5);c.truss(St,250,312,233,11);
 D(372,452,176,6);c.truss(St,372,452,182,11);D(508,560,132,6);c.truss(St,508,560,138,11);D(600,648,132,6);c.truss(St,600,648,138,11);
 D(776,916,236,12);D(726,776,236,5);c.truss(St,726,776,241,11);D(340,400,282,4);D(664,706,300,4);
 D(140,640,480,10);
 // under-lane cellar: arcade and store rooms, open chasm at right
 c.rect('#100f26',140,374,452,480);c.rect('#100f26',508,374,560,480);c.rect('#0f3a44',176,408,286,462);for(let i=0;i<4;i++)c.rect(['#2fd8f0','#ffc83a','#ff4fb0','#45f0a0'][i],184+i*25,424,202+i*25,480);c.rect('#26100f',318,404,350,480);c.rect('#ff5a4a',316,400,352,403);c.sign('#2fd8f0','#08222c',180,386,282,401);c.rect(St,380,440,436,480);
 // right building: noodle bar on the lane island, chip shop and gallery right
 c.rect('#1a1024',520,266,636,360);c.rect('#ffb04a',526,296,630,330);c.rect('#7a3414',530,299,626,328);c.rect('#a8281c',522,330,634,360);c.rect('#ffd27a',522,328,634,330);c.rect('#c8402a',514,284,640,294);c.sign('#ffc83a','#2a1808',540,262,618,282);
 c.rect(F,766,72,916,236);c.rect('#151433',774,80,908,228);c.rect(F,740,248,916,360);c.rect('#151433',748,256,908,360);
 c.rect('#0c3a40',758,284,860,342);for(const y of [300,318,336])c.rect('#58f0d0',762,y,856,y+2);c.rect('#12605e',758,342,860,360);c.sign('#2fe6d0','#06262a',754,260,864,279);c.rect('#26100f',874,288,904,360);
 c.rect('#3a1440',790,164,880,206);c.rect('#ff6ac4',794,168,876,202);c.sign('#ff3fa6','#240a26',814,92,908,130);
 // amber phone booth on the left lane island
 c.rect('#ffc45a',396,288,428,360);c.rect('#6a3c0c',400,296,424,358);c.rect('#fff0b0',400,290,424,294);
 // large projecting signs on building edges
 c.sign('#2fd8f0','#08222c',228,72,250,206);c.sign('#ffc83a','#2a1808',432,196,450,270);c.sign('#ff5a4a','#2a0a08',510,150,530,250);c.sign('#b070ff','#180a30',744,92,764,214);c.sign('#ff3fa6','#240a26',722,262,738,348);
 // ladders, rails, cables, pipes
 c.ladder(T,256,228,360);c.ladder(T,418,176,282);c.ladder(T,296,360,480);c.ladder(T,888,236,360);c.ladder(T,540,132,266);c.ladder(T,690,0,132);
 D(676,724,132,5);
 c.rail('#4a5690',48,226,228);c.rail('#4a5690',240,326,360);c.rail('#4a5690',376,414,176);c.rail('#4a5690',604,646,132);c.rail('#4a5690',780,880,236);
 for(const a of [[230,90,452,60,30],[236,110,452,120,34],[508,80,766,96,36],[508,200,744,180,30],[312,238,452,300,18],[640,372,724,372,26],[250,60,372,180,20]])c.cable('#0a0820',...a);
 c.rect(K,0,96,120,104);c.rect(K,112,40,120,104);c.rect(K,800,40,808,150);c.rect(K,808,142,960,150);c.rect(K,60,500,70,540);
 c.rect('#12122c',724,374,730,540);c.rect(T,724,450,756,452);c.rect('#12122c',634,374,640,480);
 c.hero(SPR,372,360,false);c.save('base-M1.png',6)}
// ---------- C2 neon boulevard: outdoor cross street. exits: E arcade at mid height, NW upwards, hidden passage far W, lower concourse
{const c=new Cv(960,540,23),K='#0a1230',F='#16224a',T='#cfeaff',St='#33497c',W='#8fa9d2',W2='#6f8abb';
 bands(c,['#24397e','#2f4a92','#3f5da4','#5672b4','#7386c0','#949ac8','#b5abcc','#d2b7c8','#e8bfc0'],540);
 for(const [x,w,y] of [[180,34,120],[226,26,60],[262,40,150],[320,30,90],[440,36,130],[610,30,70],[652,44,140],[720,32,100],[770,40,160]])c.tower('#8a97ca','#7f8cc2',x,w,y,540);
 // landmark hologram tower
 c.rect('#4a66b0',520,0,566,540);c.rect('#5ff0ff',528,0,532,540);c.rect('#5ff0ff',554,0,558,540);for(const [y,a,b] of [[40,508,578],[120,500,586],[236,506,580]]){c.rect('#5ff0ff',a,y,b,y+26)}
 for(const [x,w,y] of [[196,50,210],[268,38,250],[330,56,180],[420,44,260],[596,56,220],[680,44,170],[738,50,240]])c.tower('#566cab','#485d9c',x,w,y,540);
 c.rect('#425a9c',170,196,800,202);c.rect('#425a9c',170,206,800,209);for(const x of [250,400,600,720])c.rect('#425a9c',x,209,x+12,540);c.rect('#e4f0ff',300,176,470,195);c.rect('#e4f0ff',290,184,300,195);c.wins(['#33497c'],312,181,466,188,14,7,6,9,1);
 for(const [k,x,y,w,h] of [['#ff7a9a',244,250,8,40],['#5ff0ff',322,230,8,46],['#c0a0ff',388,250,22,12],['#5ff0ff',650,280,8,44],['#ff7a9a',728,220,8,50],['#ffe08a',600,300,24,10]])c.sign(k,'#33407e',x,y,x+w,y+h);
 // solid frames: left tower block, right tower block, street body
 c.rect(K,0,0,40,330);c.rect(K,0,408,96,540);c.rect('#101a3c',0,330,40,396);c.rect('#5ff0ff',18,340,21,352);
 c.rect(K,920,0,960,310);c.rect('#101a3c',920,310,960,396);c.rect('#ffffff',936,320,941,328);c.rect(K,200,0,300,16);c.rect(K,660,0,960,26);
 c.rect(K,430,410,960,540);c.rect(K,96,516,430,540);
 c.rect('#14224e',430,446,884,516);for(let x=450;x<860;x+=70){c.rect('#33508c',x,452,x+3,512);c.rect('#5ff0ff',x+24,458,x+40,461)}c.rect('#24386e',430,470,884,476);c.rect('#24386e',560,484,640,516);c.sign('#ffe08a','#3a3050',700,478,740,494);
 // left flagship, stepped facade
 c.rect(W,40,96,196,396);c.rect(W2,184,96,196,396);c.rect(W2,40,96,196,102);for(const y of [146,262])c.rect('#eaf7ff',40,y,196,y+2);
 c.rect('#0f2350',54,112,172,236);c.rect('#4ee6ff',57,115,169,233);c.rect('#2a58b8',92,150,140,190);c.rect('#e8ffff',106,160,126,180);
 c.rect('#1a2c5c',50,296,178,396);c.rect('#ffe0b0',54,302,92,392);c.rect('#dffaff',98,312,132,396);c.rect('#ffe0b0',138,302,174,392);c.sign('#e8ffff','#2c4480',58,278,168,292);
 // centre: lower concourse (below street) and glass pavilion with terrace
 c.rect('#1c2c60',96,408,430,516);c.rect('#bfeaff',120,436,220,500);c.rect('#1c2c60',166,436,170,500);c.rect('#ffe0b0',250,430,290,516);c.sign('#5ff0ff','#122050',110,416,226,430);c.rect('#e4f0ff',320,470,420,500);c.wins(['#33497c'],326,476,416,488,16,11,6,9,1);
 c.rect(W,430,296,606,396);c.rect(W2,596,296,606,396);c.rect('#1a2c5c',440,314,520,390);c.rect('#9fe8f4',444,318,516,386);c.rect('#1a2c5c',528,314,592,390);c.rect('#ffd9a8',532,318,588,386);c.sign('#ff7a9a','#402a58',450,300,540,312);
 // glass lift tube
 c.rect('#b8e6ff',626,60,668,396);c.rect('#7fb4e0',630,60,664,396);for(let y=80;y<396;y+=28)c.rect('#cfeeff',626,y,668,y+2);c.rect('#ffffff',630,318,664,322);c.rect('#e0f6ff',632,322,662,390);c.rect('#ffffff',630,390,664,396);
 // right boutique tower
 c.rect(W,744,70,920,396);c.rect(W2,744,70,756,396);for(const y of [130,250])c.rect('#eaf7ff',744,y,920,y+2);
 c.rect('#2a1c50',776,84,904,164);c.rect('#ff6f96',779,87,901,161);c.disc('#ffd0dc',840,126,24);
 c.rect('#1a2c5c',776,196,904,248);c.rect('#ffd9a8',780,200,836,246);c.rect('#ffd9a8',842,200,900,246);c.rect('#1a2c5c',764,304,908,396);c.rect('#bfeaff',768,308,816,392);c.rect('#dffaff',822,320,856,396);c.rect('#bfeaff',862,308,904,392);c.sign('#c0a0ff','#2c2460',772,286,900,300);
 const D=(a,b,y,t=9)=>c.deck(T,F,a,b,y,t);
 D(0,214,396,12);D(214,262,396,5);c.rect(St,214,401,262,404);D(330,430,396,5);c.rect(St,330,401,430,404);D(430,960,396,14);D(96,884,516,10);c.ladder(St,862,396,516);
 D(40,226,252,7);D(196,250,170,6);D(290,400,296,6);D(420,626,286,9);D(340,430,136,6);c.rect(F,352,142,356,196);c.rect(F,414,142,418,196);D(668,744,286,6);D(728,920,252,7);D(668,728,178,6);D(756,920,176,6);D(250,290,90,5);D(460,626,110,6);c.rect(F,480,116,484,286);c.rect(F,590,116,594,286);
 c.ladder(St,200,170,252);c.ladder(St,404,396,516);c.ladder(St,346,136,296);c.ladder(St,728,252,396);c.ladder(St,262,0,90);c.ladder(St,610,110,286);
 for(const r of [[44,196,252],[432,600,286],[672,740,286],[760,870,252],[334,426,396],[466,600,110]])c.rail('#4a64a0',...r);
 c.sign('#5ff0ff','#122050',198,184,214,250);c.sign('#ff7a9a','#401c40',728,84,744,170);c.sign('#ffe08a','#3a3050',608,206,624,280);c.sign('#c0a0ff','#2c2460',352,146,412,166);
 for(const [x,y] of [[700,396],[480,286],[766,176],[236,516]]){c.rect('#e8f4ff',x-12,y-12,x+12,y);c.rect('#3f7f88',x-2,y-28,x+2,y-12);c.disc('#4f9a94',x,y-36,13)}
 c.rect(St,716,330,719,396);c.rect('#ffffff',706,326,730,330);
 c.rect(K,0,60,110,68);c.rect(K,102,0,110,68);c.rect(K,850,0,858,52);c.rect(K,858,44,960,52);c.cable(K,300,10,660,18,24);
 c.hero(SPR,570,286,false);c.save('base-C2.png',6)}
// ---------- R2 culture atrium: vertical climb. exits: W airlock low, boss door top centre, sump below
{const c=new Cv(540,540,31),K='#0e2226',F='#1f3b40',T='#f2fffb',St='#5b7d80',P='#b7cdcb',P2='#93afae';
 bands(c,['#cfe9e2','#d8f0e8','#e0f5ee','#daf3ea','#cdeee0','#bfe8d4','#aee0c6'],540);
 for(const y of [70,160,250,340,430]){c.rect('#c0dcd4',40,y,500,y+4);for(let x=56;x<490;x+=30){c.rect('#b2e6c8',x,y-44,x+14,y-4);c.rect('#c6dcd8',x-1,y-48,x+15,y-44);c.rect('#c6dcd8',x-1,y-4,x+15,y)}}
 for(const [x,w] of [[96,26],[214,22],[420,30]]){c.rect('#a4c4c0',x,0,x+w,540);}
 for(const y of [118,300,470]){c.rect('#8fb4b0',60,y,480,y+4);c.truss('#8fb4b0',60,480,y+4,8);for(let x=78;x<470;x+=52){c.rect('#6fd69c',x,y-58,x+22,y-6);c.rect('#9ceabb',x+3,y-58,x+6,y-6);c.rect('#86a8a6',x-2,y-64,x+24,y-58);c.rect('#86a8a6',x-2,y-6,x+24,y)}}
 // colossal tank, off centre
 c.rect('#4c6f72',282,30,396,62);c.rect('#4fd88e',290,62,388,452);c.rect('#8af0b4',296,62,304,452);c.rect('#35b878',376,62,388,452);c.rect('#4c6f72',278,452,400,500);c.rect('#b8ffd8',290,62,388,65);
 let px=338;for(let y=96;y<440;y++){px=338+Math.round(12*Math.sin(y/34));c.rect('#d4f2cc',px-6,y,px+6,y+1)}for(let i=0;i<14;i++){const y=110+i*23,s=i%2?1:-1,x=338+Math.round(12*Math.sin(y/34));c.line('#c4e8bc',x,y,x+s*34,y-16+((i*7)%26),3)}
 // thick cut-through walls, irregular
 c.rect(K,0,0,34,352);c.rect(K,0,444,64,540);c.rect('#17343a',0,352,34,432);c.rect('#f2fffb',16,362,20,372);c.rect(K,34,0,226,26);c.rect(K,314,0,540,22);c.rect(K,506,22,540,540);c.rect(K,34,26,60,190);c.rect(K,64,524,506,540);c.rect(K,470,300,506,540);c.rect(K,226,0,314,8);
 // boss door in the ceiling centre-left bay
 c.rect('#33585c',228,8,290,86);c.rect('#dfeeea',236,18,282,86);c.rect('#ff4d4d',238,11,280,15);
 // rooms set into the walls
 c.rect(P,60,110,180,206);c.rect(P2,60,110,180,114);c.rect(P,34,302,150,432);c.rect(P2,34,302,150,306);c.rect(P,424,104,506,226);c.rect(P2,424,104,506,108);c.rect(P,410,312,470,404);
 for(const [x,y] of [[72,206],[106,206],[438,226],[470,226],[96,432],[426,404]]){c.rect('#6f8f92',x-2,y-86,x+26,y-78);c.rect('#3fd084',x,y-78,x+24,y-12);c.rect('#9cf5c0',x+3,y-78,x+6,y-12);c.rect('#cfeecb',x+9,y-56,x+16,y-26);c.rect('#6f8f92',x-3,y-12,x+27,y)}
 c.rect('#33585c',40,356,78,432);c.rect('#dfeeea',45,361,73,432);
 const D=(a,b,y,t=9)=>c.deck(T,F,a,b,y,t);
 D(0,160,432,12);D(160,214,432,5);c.truss(F,160,214,437,10);D(64,470,514,10);D(404,470,404,10);D(236,290,372,5);c.truss(F,236,290,377,10);D(150,226,306,5);c.truss(F,150,226,311,10);D(60,196,206,10);D(196,244,206,4);c.truss(F,196,244,210,10);D(396,506,226,10);D(400,440,306,5);D(372,424,150,5);c.truss(F,372,424,155,10);D(226,316,86,8);D(130,186,96,5);
 c.ladder(F,176,306,432);c.ladder(F,206,206,306);c.ladder(F,412,226,306);c.ladder(F,440,404,514);c.ladder(F,160,96,206);c.ladder(F,192,432,514);
 for(const r of [[84,172,432],[238,288,372],[152,172,306],[132,158,206],[376,422,150],[290,314,86]])c.rail('#48696c',...r);
 // rail crane, arm, hoses, consoles
 c.rect(F,60,44,228,50);c.rect(F,120,50,140,58);c.line(F,130,58,112,80,4);c.line(F,112,80,132,98,4);c.rect('#dfeeea',440,480,466,514);c.rect('#153a36',444,484,462,496);c.rect('#dfeeea',138,180,156,206);c.rect('#153a36',141,183,153,192);
 for(const a of [[84,26,110,120,18],[290,40,396,130,30],[400,470,470,420,20],[34,250,150,306,16],[440,30,470,140,14]])c.cable('#2f5a56',...a,2);
 c.rect(K,0,220,90,227);c.rect(K,83,220,90,262);c.rect(K,452,0,460,70);c.rect(K,460,63,540,70);c.rect(K,220,508,230,540);
 c.rect('#ffd23a',236,374,290,376);c.rect('#ffd23a',404,406,440,408);
 c.hero(SPR,120,432,false);c.save('base-R2.png',8)}
