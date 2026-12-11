import {sections,drawSection} from './ironwork.js';
import {rng,mix,darker,lighter,OCC_CAST,valueNoise} from './craft.js';

function crack(p,x,y,n,c){
  let u=x,v=y;
  for(let j=0;j<n;j++){const xx=u+rng.int(-3,3),yy=v+rng.int(2,5);p.line(u,v,xx,yy,c);u=xx;v=yy;}
}
function brickScars(p,x,y,w,h,c,seed){
  p.flake(x,y,w,h,[mix(c,0x8d6850,.25),mix(c,0x735341,.37),mix(c,0x4b4237,.4)],seed,.63);
  for(let k=0;k<w*h/300;k++){
    const xx=x+rng.int(1,w-6), yy=y+rng.int(2,h-5);
    p.rect(xx,yy,rng.int(2,6),1,mix(c,0x947d5b,.17));
    if(k%6===0)crack(p,xx,yy,2,darker(c));
  }
}
function masonry(p,x,y,w,h,c){
  p.cladding(x,y,w,h,c);
  brickScars(p,x,y,w,h,c,x+y);
}
function officeRender(p){
  // Worn limewash over brick: patches collect at the bottom of the wall, at
  // the outside corners and under the drain, leaving broad quiet plaster.
  for(let y=245;y<351;y++)for(let x=736;x<833;x++){
    const mass=valueNoise(x*.066,y*.055,502);
    const edge=valueNoise(x*.31,y*.24,503);
    const wet=Math.max(0,1-(351-y)/18,1-(x-736)/9,1-Math.abs(x-814)/6)*.17;
    const wear=mass*.78+edge*.22+wet;
    if(wear>.78){
      const course=Math.floor(y/4),joint=(x+(course%2)*6)%13;
      const brick=y%4===0||joint===0?0x514334:
        (course+Math.floor((x+course%2*6)/13))%3===0?0x79604b:0x6a5242;
      p.p.tint(x,y,brick);
    }else if(wear>.70)p.p.tint(x,y,0x82705a);
    else if(mass<.30)p.p.tint(x,y,0x665447);
  }
}
function externalWiring(p,x,y,w,h,c) {
  p.tube(x,y,w,2,c,false,false);p.tube(x+w-2,y,2,h,c,true,false);
  p.rect(x+w-5,y+h-4,8,9,darker(c));p.rect(x+w-3,y+h-2,4,4,lighter(c));p.rect(x+w-2,y+h,2,1,c);
}
function fuseBox(p,x,y,w,h,c,on=false) {
  p.slab(x,y,w,h,c);p.rect(x+2,y+2,w-4,Math.max(3,h*.35),darker(c));
  p.rect(x+3,y+3,2,2,on?0xbe7444:0x7c6b51);
  p.rect(x+3,y+h-5,w-6,2,darker(c));p.rect(x+w-3,y+2,1,h-4,mix(c,0x6c604c,.43));
}
function satellite(p,x,y){
  p.tube(x,y-17,2,17,0x514739,true,false);
  p.line(x-4,y-10,x+2,y-15,0x4f4538);p.rect(x-6,y-12,2,7,0x635640);
  p.rect(x+2,y-20,2,9,0x564d3f);p.line(x-7,y-15,x+7,y-18,0x675a47);
  p.rect(x+6,y-17,2,5,0x584d3c);
}
function drum(p,x,y,w,h,c){
  p.tube(x,y,w,h,c,true,false);
  p.shape([[x-1,y],[x+w*.31,y-4],[x+w*.54,y-7],[x+w*.62,y-6],[x+w+2,y]],mix(c,0x282622,.16));
  for(let j=3;j<h-1;j+=9){p.rect(x-1,y+j,w+2,2,darker(c));p.rect(x,y+j,w,1,mix(c,0x9d8669,.23));}
  p.flake(x,y+2,w,h-3,[mix(c,0x5d3f31,.38),0x624735],x,.68);
  for(const k of [3,w-5]){p.rect(x+k,y+h,2,7,0x403b34);p.line(x+k,y+h+6,x+w/2,y+h,0x494335);}
}
function foldedRoof(p,x,y,w,d,lean,c){
  const sheet=[[x,y],[x+w,y],[x+w+lean,y+d],[x+lean,y+d]];
  p.face(sheet,c,.07,-.59);
  for(let u=1;u<w-3;u+=4){
    p.face([[x+u,y],[x+u+2,y],[x+lean+u+2,y+d],[x+lean+u,y+d]],c,-.46,-.37);
    p.line(x+u+1,y+1,x+lean+u+1,y+d-1,mix(c,0xaba080,.15));
  }
  p.rect(x+lean,y+d,w,2,darker(c));
}
function risingPipe(p,x,y,w,h,c){
  const bend=4,end=x+w;
  p.tube(x,y,w-bend,4,c,false,false);
  p.poly([[end-bend,y],[end-2,y-1],[end-1,y-3],[end-1,y-5],[end+3,y-5],[end+3,y-1],[end+1,y+2],[end-2,y+4],[end-bend,y+4]],c);
  p.tube(end-1,y-h,4,h-3,c,true,false);
  p.rect(end-2,y-h+12,6,2,darker(c));p.rect(x+15,y-1,3,6,darker(c));
}
function shadeCloth(p,x,y,w,d,c){
  p.canopy(x,y,w,d,c);
  for(let i=1;i<w;i+=3){
    const len=rng.int(1,5);
    p.line(x+i-2,y+d,x+i-3,y+d+len,mix(c,0x8e8065,rng.range(0,.3)));
  }
}
function junk(p,x,y,s=1){
  for(let i=0;i<5;i++){
    const u=x+i*(s+1),v=y-rng.int(1,5)*s;
    p.poly([[u,y],[u+1,v+1],[u+4,v],[u+6,y-1]],rng.pick([0x625648,0x54483b,0x847056]));
  }
}
export function leftTenements(p){
  // Top: a two-storey maintenance room and a narrow projecting dwelling, tucked under the canopy.
  masonry(p,37,54,129,126,0x64503e);
  p.face([[153,56],[166,48],[166,179],[154,180]],0x675746,-.27,0);
  p.slab(45,61,116,3,0x42382e);p.tube(43,98,116,4,0x695641,false);
  p.slab(90,61,22,27,0x504637);p.grill(94,65,13,16,0x62513e);
  p.window(129,61,17,22,0x60513e,false,true);
  p.slab(117,138,23,41,0x4d4035);p.rect(119,140,18,37,0x5e5140);
  p.rect(120,142,15,34,0x564838);p.grill(121,167,14,7,0x594c3a);
  p.canopy(114,130,27,4,0x827057);p.grill(61,151,8,11,0x72614a);
  p.rect(123,147,6,2,0x806a51);p.rect(124,155,3,2,0x99794f);p.rect(126,155,1,1,0x4e4230);
  p.wire(141,129,160,130,9,0x3b332a);p.wire(141,132,157,133,7,0x49382e);
  fuseBox(p,51,147,10,23,0x786449);fuseBox(p,71,161,11,16,0x655340);
  p.slab(83,131,17,16,0x7d6950);p.oval(91,138,4,4,0x3e3930);p.oval(91,138,2,2,0x72654b);
  p.wire(98,136,109,121,6,0x453a30);fuseBox(p,149,145,7,11,0x7e674b,true);
  p.slab(165,44,75,88,0x645140,'grain',[41,8]);
  p.face([[191,48],[240,55],[240,129],[191,118]],0x695641,.26,.04);
  p.window(175,59,16,20,0x68533f,false,true);p.window(201,54,13,25,0x5c4c3c,false,true);
  p.rect(172,91,62,5,0x4b4034);p.rail(180,93,52,10,0x71604c,4);
  p.face([[190,92],[237,103],[237,108],[190,97]],0x4a4033,-.12,.13);
  p.line(190,84,237,95,0x7d6a52);p.line(190,94,237,105,0x524638);
  for(let x=191;x<237;x+=4){const y=84+(x-190)*.23;p.rect(x,y,1,11,0x776451);}
  p.window(210,72,10,15,0x8c7051,true,true);
  p.face([[168,112],[192,116],[225,121],[239,123],[239,128],[232,131],[167,119]],0x4b3e33,-.08,.46);
  p.poly([[171,116],[203,120],[208,119],[214,117],[219,118],[223,122],[234,124],[235,126],[222,125],[216,122],[210,122],[208,124],[171,118]],0x66533e);
  p.line(168,120,234,131,0x47392e,2);p.line(174,123,230,133,0x65513c);
  p.rect(238,112,3,12,0x695844);p.rect(240,112,1,10,0x78634a);
  p.wire(171,92,170,143,5,0x41372e);p.wire(168,129,203,143,6,0x3a322b);
  p.lamp(172,138,0xf7b86c);p.wire(165,142,183,170,7,0x39332b);
  p.slab(193,160,34,15,0x453c32);p.slab(195,162,30,11,0x584938);
  p.grill(211,163,12,8,0x68563d);junk(p,164,178);
  // Middle-left: a hanging balcony and a shuttered room recede above the lower service door.
  masonry(p,38,190,94,165,0x504536);
  p.rect(46,189,85,9,0x302c27);shadeCloth(p,48,204,81,8,0x776956);
  p.window(63,225,12,23,0x655843,false,true);p.window(94,226,25,21,0x5c503e);
  p.wire(60,238,131,236,10,0x88765e);
  for(const [x,y,w,h] of [[77,245,4,10],[82,246,4,5],[93,246,7,8],[103,245,6,7],[112,243,5,5]]){
    p.poly([[x,y],[x+w,y-1],[x+w-1,y+h],[x+1,y+h+1]],0x857462);p.rect(x+1,y+1,1,h-1,0x93806b);
  }
  p.slab(130,254,79,4,0x514737);p.rail(131,254,76,15,0x665d4c,5);
  p.line(132,278,159,258,0x473e32,3);p.wire(133,258,198,258,11,0x3f382f);
  p.slab(40,267,92,5,0x4c3c31);
  shadeCloth(p,49,284,69,10,0x77664e);p.hatch(61,307,19,46,0x61503d,'1');
  fuseBox(p,85,314,11,13,0x78654b);externalWiring(p,95,320,11,26,0x6b5841);
  p.grill(114,333,13,12,0x625440);
  // Lower workshop: a lit door under a complex of wall boxes, outflow pipes and a chain-link enclosure.
  p.cladding(43,360,148,125,0x443c32);
  p.slab(44,360,147,10,0x302b26,'courses',[28,6]);
  risingPipe(p,53,390,60,21,0x534b3b);
  p.cladding(78,425,109,55,0x574b3d);
  p.face([[78,425],[92,420],[185,420],[191,424],[188,427],[77,427]],0x625341,.06,-.61);
  p.rect(76,426,111,2,0x3a332b);
  for(const [x,y,w] of [[137,403,9],[153,399,10],[165,398,11]]){
    p.slab(x,y,w,8,0x675a49);p.grill(x+2,y+2,w-4,4,0x4c453a);
  }
  p.rect(119,436,20,44,0x3f372f);p.rect(121,438,16,41,0x5d5040);p.rect(123,440,12,36,0x594c3c);
  p.slab(124,442,9,5,0x675a49);p.rect(125,443,6,2,0x514939);p.rect(123,459,1,6,0x80705b);
  p.rect(148,438,31,20,0x3b342c);p.rect(150,439,28,17,0x2f2d27);
  p.poly([[153,439],[163,440],[162,448],[158,445],[156,450],[156,443]],0x584b3c);
  p.poly([[168,438],[175,438],[174,446],[171,446],[169,443]],0x625443);
  p.rect(149,457,31,2,0x73614b);p.slab(105,449,6,9,0x655747);
  p.wire(90,421,131,422,9,0x3d332a);p.wire(139,423,188,420,11,0x39312a);
  p.poly([[124,432],[131,428],[135,428],[141,433]],0x67533c);
  p.rect(130,431,5,2,0x9d8057);p.glow(131,431,3,1,0xf1c783,74);
  p.shape([[50,369],[81,370],[78,381],[74,386],[69,388],[64,394],[64,465],[57,469],[54,459]],0x302c28,'courses',[16,8]);
  junk(p,153,482,2);
}
export function eastDistrict(p){
  // Two shops are distinct silhouettes: a low sloping roof against the shaft; an antenna hut on the far right.
  p.shape([[494,145],[515,144],[563,158],[570,164],[569,225],[495,227]],0x574738,'grain',[41,10]);
  p.face([[494,145],[514,143],[572,158],[572,162],[515,150],[494,151]],0x79654d,.25,-.8);
  p.rect(510,167,47,2,0x473d31);p.grill(521,177,29,14,0x66513d);
  for(const x of [524,544]){p.tube(x,205,10,20,0x7d654b,true,false);p.rect(x-1,209,12,2,0x4d4134);p.rect(x-1,220,12,2,0x594737);}
  p.lamp(563,182);satellite(p,541,145);
  p.wire(552,164,575,206,6,0x473b2e);p.poly([[575,203],[585,206],[597,201],[595,217],[580,218]],0x796e51);
  masonry(p,738,166,101,59,0x62503f);p.face([[819,166],[840,168],[840,225],[817,224]],0x524335,-.6,0);
  p.slab(735,163,107,4,0x74604c);p.rect(737,167,101,2,0x40382f);
  p.hatch(747,186,19,38,0x685641);p.window(778,184,42,17,0x584a3d);p.grill(787,205,14,9,0x68604e);
  p.rect(787,180,25,2,0x73614e);p.rail(811,225,27,9,0x635344,5);
  p.rect(778,188,39,10,0x322b27);p.rect(779,191,14,1,0x605142);
  for(const [x,y,w,h] of [[780,194,4,3],[786,194,3,2],[794,192,4,5],[803,188,2,7],[809,192,4,4]]){
    p.rect(x,y,w,h,0x554b3d);p.rect(x+1,y,1,1,0x796852);
  }
  for(const x of [783,796,805,818]){p.rect(x,169,1,6,0x42382d);p.rect(x-1,174,3,2,0x665646);}
  p.rail(777,224,31,6,0x6e5d46,9);
  p.canopy(744,173,22,5,0x82705a);
  p.rect(792,152,30,3,0x463c33);drum(p,794,123,24,28,0x76624c);
  p.poly([[791,123],[794,121],[802,117],[806,115],[810,117],[816,120],[821,123]],0x524639);
  p.face([[793,122],[803,117],[806,116],[809,117],[806,119],[800,122]],0x766650,.1,-.65);
  p.rect(793,123,26,1,0x887359);p.rect(794,124,24,2,0x55483a);
  p.rect(799,126,3,22,0x6e5e4a);p.rect(814,125,3,24,0x5d4d3e);
  for(const y of [131,142,151]){
    p.rect(793,y,26,1,0x433b32);p.rect(794,y-1,23,1,0x7a6750);
  }
  p.rect(794,154,25,1,0x4b4135);
  p.line(795,161,805,156,0x423a30,2);p.line(808,156,816,161,0x4a3f32,2);
  p.tube(821,134,2,27,0x604f40,true,false);p.line(818,134,822,136,0x594a3c,2);
  p.wire(794,154,820,153,4,0x38342b);p.rect(796,154,2,9,0x504335);p.rect(816,153,2,10,0x504335);
  foldedRoof(p,739,175,25,7,-4,0x79644f);
  p.grill(750,191,10,11,0x635444);p.rect(749,207,13,17,0x4c4136);
  p.rect(749,207,1,17,0x705c46);p.rect(739,204,3,5,0x9b8360);
  p.rect(793,211,32,13,0x786652);p.rect(795,213,28,11,0x4b4236);
  p.rect(810,214,1,10,0x705e4a);p.rect(794,212,30,1,0x8b7455);
  drawSection(p,sections.radioMast);drawSection(p,sections.roofCollector);
  for(let j=0;j<4;j++)p.line(765+j*4,158,773+j*4,144,0x807d69);
  p.line(768,151,782,151,0x777662);
  // Courtyard wall behind the collection desk steps up to the right-hand jamb.
  p.poly([[839,204],[845,201],[852,201],[855,195],[862,195],[864,191],[872,189],[877,190],[878,199],[883,198],[888,191],[897,191],[899,188],[914,186],[914,225],[839,225]],0x463d32);
  p.rail(846,224,61,9,0x4b4032,12);
  p.wire(818,170,865,166,10,0x4b4034);p.wire(738,178,714,179,4,0x534737);
  // Eastern service block spans two decks; an airy cantilever opens to its left.
  p.cladding(736,230,181,125,0x39332c);
  risingPipe(p,834,291,39,37,0x514a3a);risingPipe(p,843,299,37,38,0x4c4537);
  p.slab(735,232,98,122,0x5c4b3e,'grain',[38,13]);
  officeRender(p);
  p.slab(735,232,98,13,0x3b322d,'courses',[24,6]);
  p.rect(736,249,97,2,0x493e35);p.window(748,260,29,21,0x655344,false);
  p.slab(790,257,16,23,0x5b4d40);p.tube(796,258,3,19,0x776451,true,false);
  p.rect(736,288,98,5,0x4c3d33);p.rect(737,288,94,1,0x78604b);
  p.rail(739,286,67,11,0x695748,7);p.wire(740,278,802,278,5,0x493c34);
  p.slab(751,308,24,44,0x44392f);p.rect(754,312,17,39,0x665345);
  foldedRoof(p,753,302,22,4,-2,0x786953);
  p.window(793,313,27,15,0x615142,false);
  p.shape([[830,311],[848,316],[867,323],[867,352],[830,352]],0x514537,'grain',[20,6]);
  foldedRoof(p,828,311,34,9,6,0x665746);p.hatch(836,325,12,27,0x534637);
  // The foreman's office has glazed upper doors, flaking paint and a belt-
  // driven blower. The guard hoop stands proud of the impeller and its box.
  p.rect(755,314,16,12,0x463d35);p.rect(757,316,12,8,0x343431);
  p.poly([[757,316],[769,316],[768,318],[762,318],[759,322],[757,322]],0x756b57);
  p.rect(762,315,1,10,0x685b4a);p.rect(757,326,13,1,0x8a7257);
  p.rect(767,331,3,2,0xb1976a);p.rect(756,344,14,4,0x584a3c);
  p.slab(776,311,7,9,0x71644c);p.text('4',778,313,0xc0a57a,true);
  p.tube(785,297,2,11,0x635745,true,false);
  p.wire(770,298,785,297,5,0x484035);p.wire(785,308,805,300,5,0x554939);
  p.slab(791,311,30,21,0x685a49,'grain',[15,5]);
  p.rect(793,313,25,16,0x3e3931);p.rect(795,314,9,14,0x544b3d);
  for(let v=316;v<=325;v+=3)p.line(796,v,803,v-1,0x7a6b52);
  p.oval(811,321,6,7,0x8a795f);p.oval(811,321,5,6,0x3e3c33);
  p.poly([[811,320],[808,319],[807,316],[809,315],[812,318]],0x706a55);
  p.poly([[812,320],[815,318],[816,320],[815,323],[811,322]],0x6a634f);
  p.poly([[811,322],[811,326],[809,327],[807,324],[809,321]],0x746953);
  p.oval(811,321,2,2,0x958269);p.rect(792,331,27,2,0x504638);
  for(const [u,v] of [[793,313],[818,313],[793,329],[818,329]])p.rect(u,v,1,1,0xa18a68);
  p.poly([[736,291],[745,291],[744,294],[741,295],[740,299],[736,299]],0x745d45);
  p.poly([[810,335],[823,334],[824,338],[819,337],[817,340],[814,339]],0x76604c);
  p.rect(743,270,2,13,0x4a4034);p.wire(747,274,780,275,5,0x51473a);
  p.poly([[747,257],[773,257],[778,259],[777,262],[746,262]],0x4e4235);
  p.line(748,257,773,257,0x96816a);
  p.poly([[750,262],[759,262],[759,265],[754,269],[751,269]],0x817565);
  p.rect(762,262,2,14,0x4f4338);p.rect(750,270,24,1,0x887660);
  p.slab(788,254,17,27,0x6e5c49);
  for(const x of [790,798]){
    p.rect(x,257,5,21,0x484137);p.rect(x+1,258,2,16,0x605949);
    p.line(x,277,x+4,277,0x958066);
  }
  p.rect(787,280,18,2,0x89745b);
  // The balcony projects over the entrance. Its stiles, diagonal infill and
  // sheet-metal fascia are on the near side of the hanging laundry.
  for(const [u,h,c] of [[754,8,0x7d6d55],[761,4,0x736350],[774,7,0x857761]]){
    p.poly([[u,278],[u+5,278],[u+5,278+h],[u+2,277+h],[u,279+h]],c);
    p.rect(u+1,277,1,3,0xa08a6b);
  }
  p.face([[737,286],[805,286],[805,289],[799,291],[737,291]],0x826a51,.12,-.48);
  p.rect(736,290,71,2,0x4f4135);
  for(const u of [740,753,766,779,792]){
    p.line(u,286,u+11,277,0x695c48);p.line(u+2,278,u+11,284,0x645744);
    p.rect(u,275,2,12,0x776b57);
  }
  p.line(737,275,805,275,0x93816a,2);p.line(738,277,803,277,0x514637);
  p.tube(858,340,7,12,0x78634a,true,false);p.rect(857,343,9,2,0x504538);
  // East lower floor steps into a service duct before disappearing in the framing wall.
  p.cladding(751,365,168,118,0x3a332e);
  p.slab(743,367,177,11,0x2e2825,'courses',[27,6]);
  p.face([[748,368],[766,372],[765,429],[759,448],[757,479],[748,481]],0x342d29,-.58,.1);
  for(const [x,y,w,h] of [[767,385,31,3],[767,391,15,15],[810,385,46,4],[855,396,12,39],[815,430,24,26]]){
    p.slab(x,y,w,h,0x423a32,'none');
  }
  p.slab(778,396,14,15,0x534b3d);
  p.rect(780,398,10,5,0x302d28);p.grill(778,406,22,9,0x514d3e,true);
  p.slab(817,395,50,17,0x51493d,'grain',[22,6]);p.grill(820,399,10,8,0x554d40);
  p.tube(832,395,31,2,0x554b3f,false,false);p.rect(865,398,2,11,0x3e3732);
  p.slab(779,433,26,47,0x443c35);p.rect(781,435,21,44,0x292724);
  for(let y=436;y<474;y+=4){p.rect(782,y,18,2,0x474137);p.rect(783,y,17,1,0x514b3e);}
  p.rect(782,432,23,2,0x645848);p.wire(804,439,829,431,3,0x302c27);
  p.tube(758,453,4,26,0x534b3c);p.rect(757,453,6,1,0x9e865b);
  p.cladding(511,231,79,121,0x483e33);
  p.rect(512,230,78,12,0x302b26);
  risingPipe(p,512,267,42,30,0x60523e);risingPipe(p,512,276,51,38,0x655641);
  p.wire(564,240,593,263,4,0x3b352c);
  p.rect(513,297,79,55,0x342f28);foldedRoof(p,513,292,78,10,8,0x796b57);
  for(let u=514;u<589;u+=4){
    const cap=(u-514)%12===0?0xa5967b:0x90826a;
    p.poly([[u,292],[u+1,292],[u+9,301],[u+9,303],[u+7,302]],cap);
    p.line(u+2,293,u+10,302,0x574e40);
  }
  p.rect(526,304,3,2,0x837157);p.rect(550,303,2,3,0x6c614f);
  p.poly([[575,302],[580,302],[581,305],[578,305]],0x796952);
  p.poly([[513,292],[516,292],[523,304],[520,305]],0x4f493c);
  p.poly([[584,293],[588,292],[597,301],[596,305],[592,302]],0x8b7b62);
  p.rect(517,305,2,43,0x514a3c);p.line(518,314,528,305,0x75654c,2);
  p.rect(539,303,17,3,0x534b3b);p.rect(541,305,13,2,0x7c6b4f);
  p.glow(542,305,9,1,0xeacb8e,95);
  // A lit glass parts locker, a drawer press and a narrow card reader.
  // Their outer edges share the plinth; their cutouts and fittings do not.
  p.slab(525,349,66,3,0x594e40);p.rect(526,349,61,1,0x8c7c61);
  p.face([[526,319],[529,317],[552,317],[552,349],[526,349]],0x77644b,-.26,.03);
  p.slab(528,318,23,29,0x685945,'none');
  p.rect(530,320,18,19,0x393831);p.rect(531,321,16,8,0x464438);
  for(const [u,v,w,h,c] of [[532,322,3,5,0xae8453],[538,322,3,5,0xbb9862],
    [544,321,2,6,0x82917a],[532,331,2,5,0x947646],[536,331,3,6,0xbc9560],[542,332,4,4,0xb78d55]]){
    p.rect(u,v,w,h,c);p.rect(u,v,1,h-1,mix(c,0xd5c297,.4));
  }
  p.rect(530,328,18,1,0x786d54);p.rect(530,338,18,2,0x83735a);
  p.rect(530,341,18,4,0x4a443a);p.rect(533,342,11,1,0x39352d);
  p.rect(549,321,2,15,0x8a785c);p.rect(551,326,1,5,0xb29769);
  p.rect(531,312,20,5,0x83623c);p.text('PARTS',533,312,0xf8bb67,true,28);
  p.line(527,319,547,319,0xa08e72);p.rect(526,320,1,26,0x918269);
  p.rect(530,340,18,1,0x9a866b);p.rect(533,346,11,1,0x474235);
  p.slab(554,316,17,33,0x746449);
  p.rect(555,314,14,3,0x4d5140);p.rect(557,314,10,1,0x9aa581);
  p.rect(556,319,13,9,0x433f34);p.rect(557,320,10,6,0x796246);
  p.tube(559,320,2,6,0x9c7850,true,false);p.rect(563,322,4,3,0xb38952);
  for(const [v,h] of [[329,5],[335,8]]){
    p.rect(556,v,13,h,0x4e4234);p.rect(557,v+1,11,h-2,0x8f6640);
    p.rect(559,v+1,6,1,0xac8454);p.rect(560,v+2,4,1,0x554738);
  }
  p.rect(557,345,11,2,0x504b3e);p.rect(572,319,2,29,0x393d34);
  p.rect(554,320,1,27,0x97856a);p.rect(566,333,3,1,0xc29b5d);
  p.face([[575,321],[577,317],[588,317],[589,348],[575,348]],0x59675a,-.36,.05);
  p.slab(577,318,11,28,0x576356);p.rect(578,321,8,5,0x394c44);
  p.glow(579,322,6,2,0xacc2a0,64);p.rect(578,328,9,2,0x738472);
  p.rect(579,332,6,8,0x343e36);p.rect(580,333,4,1,0x93a687);
  p.rect(580,336,2,2,0x748270);p.rect(578,342,9,3,0x435449);
  p.tube(519,316,2,29,0x5e5445,true,false);p.rect(517,317,6,9,0x4d4a3e);
  p.glow(519,319,1,2,0xa48d5e,28);
  for(const [u,h] of [[521,3],[539,2],[557,3],[575,2],[592,3]]){
    p.rect(u,302,2,h,0x483d31);p.rect(u-1,301,3,1,0x92826b);
  }
  p.wire(588,304,608,329,12,0x453b30);
}
