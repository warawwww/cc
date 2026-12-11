import {sections,drawSection} from './ironwork.js';
import {rng,mix,darker,lighter,OCC_CAST,OCC_COVER,hash2} from './craft.js';
import {motionOf} from './engine/anim/motion.js';

function beam(p,x,y,xx,yy,w,c){
  p.line(x,y,xx,yy,darker(c),w+1);p.line(x,y-1,xx,yy-1,c,Math.max(1,w-1));
  p.line(x,y-1,xx,yy-1,mix(c,0xb99b75,.14),1);
}
function pier(p,x,top,w,bottom,c){
  p.slab(x,top,w,bottom-top,c,'courses',[26,10],OCC_CAST);
  p.rect(x+1,top,2,bottom-top,mix(c,0xd3af7a,.13));p.rect(x+w-3,top,3,bottom-top,darker(c));
  for(let y=top+6;y<bottom;y+=23){p.rect(x-1,y,w+2,3,darker(c));p.bolts(x,y,w,7,lighter(c));}
}
function chippedDeck(p,x,y,w,heavy=true,c=0x78694e){
  const h=heavy?14:6;
  p.slab(x,y+1,w,h,heavy?0x4b4031:0x594a37,'courses',[27,6],OCC_COVER);
  let u=x;
  while(u<x+w){
    const n=Math.min(x+w-u,rng.int(7,21)),drop=rng.chance(.21)?1:0;
    const stone=rng.pick([c,mix(c,0xb3a184,.12),mix(c,0x494336,.16),mix(c,0xc6a871,.19)]);
    p.face([[u,y+drop],[u+n-1,y],[u+n,y+2],[u+n-2,y+4],[u+2,y+4],[u,y+3]],stone,.06,-.64,OCC_COVER);
    if(n>7)p.rect(u+2,y+1,n-5,1,lighter(stone));
    if(n>12)p.rect(u+5,y+5,4,1,0x62523c);
    u+=n;
  }
  if(heavy){
    p.rect(x,y+h-2,w,3,0x362e26);
    for(let i=3;i<w-3;i+=rng.int(9,22)){
      const size=rng.int(2,9);
      p.poly([[x+i,y+11],[x+i+size,y+10],[x+i+size-1,y+14],[x+i+2,y+14+rng.int(0,4)]],0x40372d);
    }
  }
}
function bracedBridge(p,x,y,w,depth,c=0x66523c){
  const panel=w>100?25:20,base=y+depth+3;
  p.slab(x,y,w,4,mix(c,0x92765b,.4),'grain',[27,3],OCC_COVER);
  p.rect(x,y,w,1,0x9b8363);p.rect(x,y+3,w,2,0x47392c);
  for(let i=0;i<w;i+=panel){
    const last=Math.min(i+panel,w),mid=(i+last)*.5;
    p.line(x+i,base,x+mid,y+4,darker(c),3);
    p.line(x+mid,y+4,x+last,base,c,3);
    p.rect(x+i,base-1,3,3,darker(c));
  }
  p.rect(x,base,w,3,darker(c));p.rect(x,base,w,1,c);
  p.bolts(x,y+2,w,14,0x89725b);
}
// A riveted span repaired in sections. The lower chord changes height at the
// splice, while the continuous top flange is the surface the courier uses.
function serviceSpan(p,x,y,panels){
  const width=panels.at(-1)[0],iron=0x695541;
  p.face([[x-3,y],[x+width+3,y],[x+width+2,y+3],[x-1,y+4]],0x8c785b,.08,-.66,OCC_COVER);
  p.rect(x,y+3,width,3,0x483a31);
  let start=0,lower=13;
  for(const [end,knee,depth,over] of panels){
    const u=x+start,v=x+end,tip=x+knee;
    p.face([[u-1,y+lower],[tip-1,y+5],[tip+4,y+5],[u+3,y+lower+1]],iron,-.38,-.15,OCC_CAST);
    p.face([[tip+1,y+5],[tip+4,y+5],[v+1,y+depth],[v-3,y+depth+1]],0x574637,.35,.11,OCC_CAST);
    p.line(u,y+lower,tip,y+5,0x877055);
    p.poly([[u-1,y+lower],[v,y+depth-1],[v+1,y+depth+2],[u-1,y+lower+3]],0x4d4033);
    p.line(u,y+lower,v,y+depth,0x786348);
    p.poly([[tip-4,y+4],[tip+5,y+4],[tip+4,y+7],[tip+1,y+9]],0x534538);
    if(over){p.rect(v-5,y+depth-1,8,4,0x685743);p.rect(v-4,y+depth,2,1,0x998161);}
    start=end;lower=depth;
  }
}
function brokenMasonry(p,x,y,width){
  const blocks=[[0,13,2],[13,11,0],[24,20,3],[44,8,1],[52,16,4],[68,10,2],[78,18,0]];
  for(const [start,w,drop] of blocks){
    if(start>=width)break;
    const u=x+start,end=x+Math.min(width,start+w);
    p.face([[u,y+2],[end-2,y+1],[end,y+3],[end-2,y+7+drop],[u+3,y+8+drop],[u,y+6]],
      start%3===0?0x5a4e3c:0x504534,-.12,.32,OCC_CAST);
    p.poly([[u+1,y],[end-1,y],[end-2,y+2],[end-5,y+3],[u+2,y+2]],start%2?0x95856a:0x85765b);
    p.line(u+2,y+8+drop,end-2,y+7+drop,0x302b24);
  }
}
function bearingPocket(p,x,y,dir){
  const pts=a=>a.map(([u,v])=>[x+dir*u,y+v]);
  // Break back the concrete behind the shoe. The slots open onto the alley,
  // with two rebars still fastened to the intact course.
  for(let dy=9;dy<32;dy++){
    const bite=dy<14?1:dy<21?4:dy<27?2:6;
    for(let u=0;u<bite;u++)p.p.erase(x+dir*u,y+dy);
  }
  p.face(pts([[0,2],[16,2],[20,4],[18,8],[6,9],[4,7],[0,7]]),0x7d6b53,-dir*.25,-.25,OCC_COVER);
  p.poly(pts([[1,8],[10,8],[10,12],[8,13],[4,11],[1,11]]),0x3c352c);
  p.line(x,y+8,x+dir*9,y+8,0x9d8661);
  p.rect(x+dir*3,y+13,1,13,0x68563e);p.rect(x+dir*6,y+11,1,23,0x514433);
  p.face(pts([[7,17],[22,16],[25,19],[23,22],[12,24],[7,22]]),0x584c3c,dir*.35,.34);
  p.line(x+dir*9,y+17,x+dir*20,y+16,0x78664d);
}
function rivetedBracket(p,x,y,dir,run,rise){
  const tip=x+run*dir,base=y+rise;
  p.face([[x,base-4],[tip-dir*3,y],[tip+dir*2,y],[x,base+3]],0x584839,dir*.38,.18,OCC_CAST);
  p.line(x,base-3,tip-dir*2,y,0x887157);
  p.poly([[x,y],[x+dir*14,y],[x+dir*4,y+11],[x,y+12]],0x493e32);
  p.poly([[tip-dir*9,y],[tip+dir*4,y],[tip+dir*2,y+5],[tip-dir*7,y+7]],0x594a39);
  for(const [u,v] of [[3,2],[8,2],[3,6],[run-4,3],[run,2]]){
    p.rect(x+dir*u,y+v,2,2,0x41372f);p.rect(x+dir*u,y+v,1,1,0x9b8160);
  }
}
function handrail(p,x,y,posts,bent){
  for(let i=0;i<posts.length;i++){
    const [u,h]=posts[i],xx=x+u;
    p.rect(xx-2,y-2,5,2,0x4a3b2f);p.rect(xx,y-h,2,h-1,0x514034);
    p.rect(xx,y-h+1,1,Math.min(5,h-1),0x887050);
    if(i+1===posts.length)break;
    const [v,k]=posts[i+1];
    if(i===bent){
      p.wire(xx,y-h+1,x+v,y-k+3,4,0x514332);
      p.line(xx,y-h/2,x+v-4,y-k/2+3,0x60513d);
    }else{
      p.line(xx-2,y-h,x+v+2,y-k,0x5a4535,2);
      p.line(xx+1,y-h-1,x+v-2,y-k-1,0x927553);
      p.line(xx,y-h*.48,x+v,y-k*.48,0x715b40);
    }
  }
}
export function frontIron(p){
  // Only these near-side members cross the traveller: openings stay transparent.
  handrail(p,623,352,[[1,15],[16,16],[22,8]],1);
  handrail(p,657,352,[[0,14],[12,15],[28,15],[42,13]],2);
  handrail(p,561,480,[[1,12],[15,12],[32,7],[49,10],[57,12]],1);
  handrail(p,652,480,[[0,15],[17,15],[33,14],[58,14]],-1);
  handrail(p,658,224,[[1,14],[18,15],[42,15],[69,14]],1);
  for(const [x,y,w] of [[623,352,66],[560,480,161],[648,224,84]]){
    p.rect(x,y,w,2,0x685640);p.line(x+4,y,x+14,y,0x9a805a);
    for(let u=7;u<w-4;u+=23)p.rect(x+u,y+1,3,1,0x362e26);
  }
  for(const x of [452,504]){
    p.rect(x,151,2,389,0x46392e);
    for(let y=174;y<540;y+=39){p.rect(x-1,y,4,3,0x6a5440);p.rect(x,y,1,1,0x977855);}
  }
}
function grass(p,x,y,w,n,c){
  for(let i=0;i<n;i++){
    const a=x+rng.int(0,w),h=rng.int(2,6),end=a+rng.int(-4,4);
    p.line(a,y,end,y-h,rng.pick([c,mix(c,0xb29769,.25),darker(c)]));
  }
}
function lampGrass(p,x,y){
  for(let i=0;i<4;i++){const u=x+i*2,h=[7,14,9,4][i];p.line(u,y,u-2,y-h,0x84714c);p.rect(u-3,y-h-2,2,3,0xa99562);if(i===1||i===2)p.glow(u-3,y-h-2,1,2,0xffcc75,90);}
}
function conduit(p,x,y,w,h,c){
  p.tube(x,y,w-5,5,c,false);
  p.poly([[x+w-6,y],[x+w-2,y],[x+w+1,y+4],[x+w+1,y+8],[x+w-4,y+8],[x+w-4,y+6],[x+w-7,y+4]],c);
  p.tube(x+w-4,y+6,5,h-6,c);
}
export function walkways(p){
  // Upper west deck terminates in a short steel bridge and then a rubble ramp down to the lift.
  chippedDeck(p,36,176,205,true);
  p.shape([[35,185],[237,185],[236,196],[230,198],[224,203],[219,203],[217,200],[195,199],[184,196],[151,196],[146,194],[101,194],[96,192],[51,193],[44,197],[35,197]],0x37312a,'courses',[28,8],OCC_CAST);
  bracedBridge(p,241,176,145,10);
  beam(p,240,226,272,188,4,0x5a4936);beam(p,383,226,351,188,4,0x5a4939);
  p.shape([[382,179],[390,182],[395,188],[405,194],[412,204],[423,211],[432,221],[455,224],[456,237],[426,238],[413,229],[400,224],[386,210],[383,198]],0x5d4e3b,'courses',[15,5],OCC_CAST);
  for(let i=0;i<15;i++){const x=383+i*3,y=180+i*3.1;p.rect(x,y,5,2,rng.pick([0x8e795a,0x786547,0x9d8967]));}
  drawSection(p,sections.wellStairs,OCC_CAST);
  chippedDeck(p,429,224,23,true,0x817052);chippedDeck(p,509,224,65,true,0x817052);drawSection(p,sections.westBridgeEnd,OCC_COVER);
  drawSection(p,sections.eastBridgeEnd,OCC_COVER);chippedDeck(p,682,224,234,true,0x827358);
  beam(p,737,269,706,238,4,0x584636);
  p.rail(249,179,39,17,0x6c553c);p.rail(298,179,28,12,0x70583e);p.rail(332,179,42,18,0x69523c);
  p.rail(182,176,45,13,0x554435,7);
  // Centre story. Car wheels sit on continuous rails on an open steel underframe.
  chippedDeck(p,0,352,146,true);
  p.slab(145,352,305,4,0x68503c,'grain',[33,3],OCC_COVER);
  p.rect(147,352,303,1,0x967653);p.slab(171,368,253,4,0x4b382f);
  p.rect(173,369,247,1,0x70533d);
  for(const [x,w] of [[208,8],[227,9],[352,8],[371,10]]){
    pier(p,x,371,w,480,0x4f392e);p.rect(x-2,464,w+4,16,0x4f4134);
    p.rect(x+w-2,378,2,84,0x302a26);p.rect(x+2,376,1,84,0x735741);
  }
  p.truss(175,373,247,14,38,0x49392d);
  p.rect(173,386,252,4,0x3f322b);p.rect(176,385,246,1,0x785d43);
  for(const [x,ex] of [[212,189],[231,253],[357,337],[377,399]])beam(p,x,406,ex,387,4,0x594434);
  p.wire(186,391,275,389,7,0x483b2d);p.wire(273,389,379,386,13,0x493b2e);
  chippedDeck(p,509,352,115,true);
  serviceSpan(p,623,352,[[16,9,12,1],[42,33,14,0],[66,53,12,1]]);
  chippedDeck(p,688,352,272,true);
  brokenMasonry(p,549,352,75);brokenMasonry(p,689,352,86);
  p.shape([[36,366],[77,367],[77,377],[74,378],[73,455],[69,461],[68,472],[58,467],[58,381],[51,379],[46,378]],0x342f29,'courses',[17,9],OCC_CAST);
  p.shape([[509,360],[624,360],[624,377],[623,384],[609,385],[594,385],[581,387],[561,387],[560,479],[552,488],[510,488]],0x3a322b,'courses',[21,8],OCC_CAST);
  p.slab(560,382,63,3,0x534737,'none');p.rect(563,384,55,2,0x3e352b);
  p.shape([[686,359],[916,359],[916,387],[903,391],[899,456],[882,456],[879,391],[851,389],[827,386],[751,387],[718,386],[707,385],[688,384]],0x332e28,'courses',[21,8],OCC_CAST);
  p.slab(690,382,62,3,0x514435,'none');
  beam(p,558,432,613,385,4,0x594937);beam(p,557,388,577,407,3,0x594937);
  p.rect(581,386,2,18,0x4a3d2f);
  beam(p,752,434,700,386,5,0x514334);beam(p,750,390,730,410,3,0x504132);p.rect(725,386,3,20,0x43392d);
  rivetedBracket(p,561,385,1,55,47);rivetedBracket(p,750,386,-1,51,46);
  for(const [x,y,w] of [[564,373,31],[601,368,14],[703,372,29],[732,363,23],[517,365,27]]){
    p.poly([[x,y+1],[x+4,y],[x+w-2,y],[x+w,y+2],[x+w-3,y+5],[x+2,y+5]],0x3c342c);
    p.rect(x+4,y,w-9,1,0x544838);
  }
  bearingPocket(p,622,352,-1);bearingPocket(p,689,352,1);
  for(const [x,y,w,h] of [[570,361,15,5],[587,365,10,5],[600,360,18,4],[706,359,13,5],[725,366,18,5]]){
    p.stone([[x,y+1],[x+3,y],[x+w-2,y],[x+w,y+2],[x+w-2,y+h],[x+2,y+h+1]],
      0x54483a,[11,4],OCC_CAST);
  }
  p.wire(583,385,610,380,5,0x42382e);p.line(600,382,600,393,0x534432);
  for(const [x,y,h] of [[615,385,7],[618,384,11],[624,372,13],[628,369,9],[635,368,5],[691,384,8],[696,384,4]])p.rect(x,y,1,h,0x524332);
  p.rail(891,352,18,17,0x736045,11);
  // Low service passage. Two stone landings frame a long iron span with light visible through it.
  chippedDeck(p,79,480,374,true,0x827154);chippedDeck(p,512,480,49,true,0x766347);
  serviceSpan(p,560,480,[[25,14,14,0],[51,40,13,1],[73,59,14,0],[104,94,12,1],[130,121,14,0],[161,148,13,1]]);
  chippedDeck(p,720,480,105,true);
  p.slab(552,490,8,50,0x3b322b,'courses',[14,6],OCC_CAST);
  p.slab(720,490,9,50,0x40362c,'courses',[14,7],OCC_CAST);
  beam(p,559,531,598,495,4,0x514333);beam(p,559,497,577,514,3,0x514333);
  beam(p,722,533,682,495,4,0x514334);beam(p,722,496,705,513,3,0x4a3d31);
  p.shape([[806,480],[818,479],[823,473],[833,473],[839,465],[850,464],[860,455],[921,455],[921,469],[868,471],[858,478],[850,484],[815,492]],0x60523d,'courses',[17,6],OCC_CAST);
  for(let i=0;i<6;i++)p.rect(815+i*8,479-i*4,10,2,0x8e7b5a);
  chippedDeck(p,850,456,69,true);
  p.ladder(184,177,252,0x76664b);p.ladder(103,352,480,0x71624c);
  p.ladder(683,224,274,0x7d6a4a);p.ladder(873,224,310,0x695c45);p.ladder(894,352,456,0x75634b);
  p.wire(200,203,343,193,23,0x493e30);p.wire(236,193,341,190,21,0x4a3b2e);
  p.wire(239,203,347,222,19,0x60513b);p.wire(583,239,679,235,22,0x544634);
  p.wire(631,365,677,369,13,0x584836);p.wire(660,367,680,370,5,0x514334);
  p.rect(678,367,1,25,0x66523b);p.rect(677,390,2,2,0x514234);
  p.wire(562,493,690,493,15,0x534635);
  for(const [x,y,w,n] of [[45,176,22,16],[207,176,22,9],[414,223,17,12],[588,224,21,15],[832,224,16,9],[733,352,22,15],[863,353,21,14],[91,480,43,21],[316,480,50,30],[737,479,40,20]])grass(p,x,y,w,n,0x8b815d);
  for(const [x,y] of [[431,224],[838,224],[836,353],[394,480]])lampGrass(p,x,y);
  for(const [x,y,w] of [[37,176,202],[383,181,12],[434,224,17],[510,224,113],[650,224,264],[0,352,143],[510,352,111],[689,352,228],[78,480,370],[723,480,92]]){
    // Crumbling bed: the hard upper edge catches the key only in surviving patches.
    for(let u=1;u<w-5;u+=rng.int(9,20)){
      const n=rng.int(4,9),drop=rng.int(0,2);
      p.face([[x+u,y],[x+u+2,y-(drop===2?1:0)],[x+u+n,y],[x+u+n-1,y+2],[x+u+1,y+2]],
        rng.pick([0x88775e,0x998569,0x70654c,0x776953]),.12,-.62);
      if(drop===2){p.rect(x+u+n,y+1,2,3,0x453b2f);p.rect(x+u,y+3,2,1,0x72644e);}
    }
  }
  // Fence under the workshop, with an opening and a rock mound behind it.
  for(let y=451;y<480;y++)for(let x=287;x<353;x++)
    if(((x+y)%4===0||(x-y+600)%4===0)&&((x-319)**2*.03+(480-y)**2>17))p.p.put(x,y,0x696345);
  for(const x of [286,323,352])p.rect(x,450,1,31,0x494335);
  p.rect(286,450,67,1,0x73674c);p.poly([[310,480],[315,474],[321,472],[325,470],[332,470],[335,467],[339,466],[343,468],[349,463],[354,460],[360,461],[366,479]],0x423f34);
  grass(p,311,480,52,28,0x747351);
}
const breeze=motionOf({period:5.5,steps:33,keys:[[0,0],[1.3,.8],[1.9,.4],[2.7,1.5],[3.3,.4],[4.45,-.7],[5.5,0]]});
export function hangingFabric(b,t){
  b.style({z:.52,emis:0,occ:0});
  for(const [x,y,w,h,c] of [[281,227,7,8,0x776750],[300,231,10,6,0x887557],[321,228,5,9,0x726650],[329,227,4,5,0x827358]]){
    const end=Math.round(breeze.value(t-(x-280)*.011)*1.6);
    b.quad(x,y,x+w,y+1,x+w+end-1,y+h,x+end+1,y+h-2,c);
    b.line(x+2,y+1,x+end+2,y+h-3,1,darker(c));
    b.rect(x,y-1,2,2,0x675744);
  }
}
export function shaft(p){
  // Counterweight rides inside an enclosed shaft. The two deep side channels stay legible at night values.
  p.slab(450,137,60,403,0x39302b,'courses',[19,8]);
  p.rect(458,152,44,388,0x292828);
  for(let v=170;v<540;v+=43){
    p.line(460,v+4,498,v+38,0x463a31,4);p.line(498,v+4,460,v+38,0x40362e,4);
    p.slab(458,v+7,45,3,0x40352e);
  }
  for(const x of [451,501]){
    p.slab(x,144,8,396,0x644c3b,'grain',[3,38]);p.rect(x+1,146,1,394,0x85664c);
    p.rect(x+6,146,2,394,0x362e28);
    for(let v=145;v<540;v+=17){p.rect(x-1,v,10,3,0x554233);p.bolts(x,v,8,4,0x8b6f50);}
  }
  for(const x of [467,489]){
    p.rect(x,164,5,376,0x39352f);p.rect(x+1,164,2,376,0x5b5040);
    p.rect(x+4,166,1,374,0x393129);
  }
  p.slab(449,141,63,10,0x65503f,'grain',[27,3],OCC_CAST);
  for(const x of [471,488]){
    p.rect(x-5,151,10,13,0x49453c);p.rect(x-4,153,2,10,0x6c6657);
    p.oval(x,164,7,7,0x615e50);p.oval(x,163,6,6,0x827b67);p.oval(x,163,4,4,0x595649);p.oval(x,163,2,2,0x38382f);
    p.rect(x-3,168,6,1,0x928772);
  }
  p.rect(455,145,48,2,0x392e28);p.rect(457,150,43,1,0x88745a);
  for(const x of [450,505]){p.rect(x,143,5,8,0x68523c);p.rect(x+1,145,2,2,0xa18762);p.rect(x+1,146,2,1,0x4e3b2e);}
}
function fracturedSection(p){
  // Distance into actual masonry governs which parts of a broken course show a cut face.
  const {w,h,aux,albedo}=p.p,dist=new Uint8Array(w*h);
  for(let i=0;i<dist.length;i++)dist[i]=aux[i*4]?30:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    if(dist[i])dist[i]=Math.min(dist[i],x?dist[i-1]+1:30,y?dist[i-w]+1:30);
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
    const i=y*w+x;
    if(dist[i])dist[i]=Math.min(dist[i],x<w-1?dist[i+1]+1:30,y<h-1?dist[i+w]+1:30);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,d=dist[i];if(!d||d>23||albedo[i*4+3]!==OCC_CAST)continue;
    const row=Math.floor(y/6),offset=Math.floor(hash2(row,4,92)*14);
    const col=Math.floor((x+offset)/15),seam=(x+offset)%15,v=y%6;
    const grain=hash2(col,row,738),exposure=Math.max(0,1-d/(9+grain*16));
    const face=(seam>1&&v>0)?(.50+.50*grain):.23;
    const c=mix(0x272521,0x79634d,exposure*face*(x<436&&y<146?.29:.72));
    p.p.tint(x,y,c);
    if(seam===2||v===1)p.p.setNormal(x,y,seam===2?-.44:0,v===1?-.64:0);
  }
}
export function enclosure(p){
  // The deep ceiling, its masonry return and the two side walls frame separate openings.
  const roof=[[0,0],[527,0],[524,5],[523,10],[517,15],[515,22],[510,27],[509,35],[514,39],[505,42],[506,50],[506,64],[506,76],[509,82],[509,101],[512,111],[511,130],[517,141],[510,144],[499,143],[488,145],[478,143],[466,144],[451,141],[448,132],[452,124],[451,111],[448,104],[449,84],[444,76],[443,69],[434,68],[428,62],[419,60],[413,54],[403,52],[391,53],[388,51],[345,51],[339,49],[319,52],[306,49],[294,50],[286,47],[270,49],[252,47],[243,53],[234,53],[230,47],[197,47],[187,50],[173,51],[164,56],[160,68],[154,74],[149,73],[144,64],[123,61],[104,61],[85,65],[77,72],[68,76],[57,90],[51,97],[49,115],[46,124],[46,147],[43,157],[44,184],[42,194],[43,219],[37,224],[38,252],[47,269],[41,282],[0,282]];
  p.shape(roof,0x292826,'grain',[62,12],OCC_CAST);
  // Blocks around the crown of the elevator head and broken voussoirs on the soffit.
  for(const [x,y,w,h] of [[68,46,22,9],[98,44,29,11],[134,41,25,10],[171,37,20,10],[191,34,22,11],[231,35,19,9],[259,36,31,10],[310,38,22,10],[342,34,28,12],[374,30,21,15],[405,37,17,13],[430,47,16,15],[450,59,14,13],[452,79,12,17],[449,100,11,15],[453,114,9,19],[494,73,12,14],[498,96,11,20],[493,122,15,15]]){
    p.stone([[x,y+2],[x+3,y],[x+w-2,y+1],[x+w,y+4],[x+w-2,y+h],[x+1,y+h-1]],0x34312a,[16,7],OCC_CAST);
  }
  p.rect(307,58,128,5,0x332e27);p.rect(307,49,3,13,0x332e27);
  // Ducts crossing the apertures pass in front of lit facades. The elbows have a real return into the soffit.
  p.tube(40,75,115,6,0x32312b,false,false);
  p.shape([[153,76],[156,73],[156,47],[166,46],[166,72],[164,78],[161,81],[154,82]],0x2c2b27,'none');
  p.rect(80,75,3,7,0x39362f);p.rect(137,75,2,7,0x35332c);
  p.tube(45,113,40,4,0x443c30,false,false);
  p.shape([[43,117],[44,111],[78,76],[83,75],[82,80],[49,116],[46,120]],0x302a23,'none',[18,6],OCC_CAST);
  p.line(49,111,76,83,0x43382d);
  p.rect(94,64,3,11,0x2b2722);p.rect(105,62,2,11,0x332c24);
  p.poly([[136,51],[137,51],[137,65],[135,72],[134,72],[135,64]],0x322b23);
  p.rect(89,83,2,29,0x332d25);p.wire(68,90,120,80,16,0x312b23);
  p.poly([[84,114],[87,112],[87,96],[91,96],[91,113],[88,117],[83,117]],0x3f382d);
  p.wire(54,125,84,124,2,0x352f29,2);p.wire(83,124,104,85,10,0x3a342a,2);
  p.tube(309,58,125,7,0x302e27,false,false);p.rect(307,46,8,17,0x302e27);
  p.rect(314,64,14,2,0x38342b);p.rect(345,59,3,8,0x36322a);
  drawSection(p,sections.westCantilever,OCC_CAST);
  p.shape([[827,0],[960,0],[960,282],[917,283],[914,268],[913,228],[908,207],[912,189],[907,171],[911,146],[906,117],[900,107],[893,100],[886,86],[870,78],[841,78],[834,72],[833,55],[819,49],[811,40],[800,36],[794,24],[804,17],[815,13]],0x282723,'grain',[45,10],OCC_CAST);
  drawSection(p,sections.eastCantilever,OCC_CAST);
  p.tube(847,68,71,7,0x302d26,false,false);
  p.shape([[831,26],[839,29],[839,63],[843,68],[849,68],[849,75],[841,75],[835,72],[831,65]],0x302d26);
  for(const [x,y,w,h] of [[448,96,5,9],[451,112,6,10],[449,128,6,6],[503,58,4,8],[503,88,5,9],[504,108,7,7],[499,129,9,8],[487,138,10,4],[459,135,8,5]]){
    p.stone([[x,y+1],[x+w-1,y],[x+w,y+h-2],[x+w-2,y+h],[x,y+h-1]],0x473a2f,[12,5]);
  }
  for(const [x,y,ex,ey,s,w] of [[158,55,307,48,25,2],[261,48,352,67,18,1],[249,49,431,68,32,1],[402,59,450,104,10,1],[445,59,501,72,10,1],[499,38,552,22,14,1],[748,28,833,45,21,1],[768,46,840,57,16,1],[840,67,908,94,13,2],[47,97,146,74,18,1]])p.wire(x,y,ex,ey,s,0x322c24,w);
  for(const [x,y,h] of [[91,67,11],[140,56,17],[229,45,15],[241,48,22],[256,47,8],[351,50,15],[415,54,19],[431,62,12],[460,64,23],[521,42,13],[535,41,8],[761,44,12],[777,46,9],[837,56,13],[898,96,16]])p.rect(x,y,1,h,0x484034);
  // Lower portal masonry: a dark perimeter with just enough relief to show the masonry in section.
  p.shape([[0,370],[36,370],[37,383],[47,395],[48,444],[56,450],[57,463],[65,467],[70,476],[83,480],[109,491],[142,493],[157,498],[220,501],[248,499],[278,503],[312,503],[327,508],[350,506],[369,510],[400,509],[422,514],[436,516],[438,540],[0,540]],0x2e2b26,'courses',[33,9],OCC_CAST);
  p.shape([[960,365],[960,540],[715,540],[716,513],[729,501],[749,499],[789,498],[804,489],[824,489],[832,479],[854,477],[862,469],[904,464],[915,449],[917,424],[919,411],[920,377]],0x302c27,'courses',[32,8],OCC_CAST);
  p.shape([[0,408],[22,408],[26,423],[28,459],[41,468],[46,487],[73,492],[80,504],[113,512],[163,519],[211,522],[251,526],[324,528],[371,531],[401,540],[0,540]],0x242320,'grain',[60,12]);
  fracturedSection(p);
  conduit(p,-4,382,46,70,0x52493b);conduit(p,91,496,98,34,0x464035);conduit(p,224,503,163,35,0x4b4336);
  p.lamp(26,295);p.lamp(935,295);
}
