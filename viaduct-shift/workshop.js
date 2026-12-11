import {sections,drawSection} from './ironwork.js';
import {contours,coachPaint} from './contours.js';
import {mix,rng,darker,lighter,OCC_CAST} from './craft.js';

function wheel(p,x,y,r) {
  p.oval(x,y,r+1,r,0x2a2623);p.oval(x,y-1,r-1,r-2,0x50483c);
  p.oval(x,y-1,r-3,r-3,0x302c28);p.rect(x-2,y-2,4,3,0x6b5945);
}
function paintedPart(p,paths){
  for(const [color,coords] of paths){
    const points=[];
    for(let i=0;i<coords.length;i+=2)points.push([coords[i],coords[i+1]]);
    p.poly(points,color);
  }
}
// The dynamic batch accepts convex polygons. Split concave outlines at scanlines once;
// each run keeps its position relative to its own articulated part.
function compilePart(paths){
  const runs=[];
  for(const [color,coords] of paths){
    const ys=coords.filter((_,i)=>i%2===1);
    for(let y=Math.floor(Math.min(...ys));y<Math.ceil(Math.max(...ys));y++){
      const crossings=[],scan=y+.5;
      for(let i=0,j=coords.length-2;i<coords.length;j=i,i+=2){
        const a=coords[j+1],b=coords[i+1];
        if((a<=scan&&b>scan)||(b<=scan&&a>scan))
          crossings.push(coords[j]+(scan-a)*(coords[i]-coords[j])/(b-a));
      }
      crossings.sort((a,b)=>a-b);
      for(let k=0;k+1<crossings.length;k+=2){
        const x=Math.ceil(crossings[k]-.5),end=Math.ceil(crossings[k+1]-.5);
        if(end>x)runs.push([x,y,end-x,color]);
      }
    }
  }
  return runs;
}
const coatRuns=compilePart(contours.technician),gloveRuns=compilePart(contours.glove);
function enamelWear(p){
  const {albedo,w}=p.p;
  for(const [x,y,width,color] of compilePart(coachPaint)){
    let pixel=(y*w+x)*4;
    for(let i=0;i<width;i++,pixel+=4){
      albedo[pixel]=color>>16;albedo[pixel+1]=(color>>8)&255;albedo[pixel+2]=color&255;
    }
  }
}
function tools(p){
  p.glow(245,300,16,1,0xedbb76,50);
  p.glow(247,301,12,1,0xf4d18b,60);
  paintedPart(p,contours.press);paintedPart(p,contours.suspendedTools);
  p.rect(232,305,1,1,0xab7c47);
  p.wire(240,309,245,300,2,0x755435);
  p.rect(262,327,7,2,0x68533c);p.rect(264,325,2,2,0x988055);
  p.rect(264,323,1,2,0xb99b62);
  p.rect(218,330,71,2,0xb29465);p.rect(217,332,74,1,0x69533c);
}
function enamelSign(p){
  const glyphs={P:[14,9,9,14,8,8],R:[14,9,9,14,10,9],O:[6,9,9,9,9,6],S:[7,8,6,1,1,14],T:[7,2,2,2,2,2],H:[9,9,15,9,9,9],E:[15,8,14,8,8,15],I:[7,2,2,2,2,7],C:[7,8,8,8,8,7]};
  let x=352;
  for(const letter of 'PROSTHETICS'){
    const small=letter==='I'||letter==='T',width=small?3:4;
    for(let y=0;y<6;y++)for(let u=0;u<width;u++)if(glyphs[letter][y]&(1<<(width-u-1)))p.glow(x+u,261+y,1,1,0xf9bc6a,81);
    x+=width+1;
  }
}
export function workshop(p){
  p.shape([[173,353],[425,353],[425,357],[419,361],[400,363],[367,363],[358,365],[347,365],[340,362],[247,362],[243,365],[222,365],[209,363],[179,362],[173,359]],0x3d3530,'none');
  p.tube(221,358,139,4,0x514639,false,false);p.rect(175,365,247,2,0x4d4036);
  for(const [x,w] of [[179,48],[351,58]]){
    p.poly([[x,355],[x+w,355],[x+w-3,362],[x+w-8,364],[x+5,363]],0x3b342d);
    p.rect(x+3,358,w-7,2,0x574b3f);p.bolts(x+2,359,w-5,9,0x655748);
  }
  for(const x of [192,218,354,381,402])wheel(p,x,357,7);
  p.rect(167,352,249,5,0x3e342b);p.rect(178,359,49,2,0x5d4b39);p.rect(353,360,49,1,0x665641);
  p.shape([[169,354],[423,354],[418,358],[408,360],[350,360],[345,359],[237,359],[234,361],[177,360]],0x3d332c,'grain',[22,4]);
  p.rect(238,359,104,2,0x584635);
  drawSection(p,sections.sillFittings);
  p.shape([[155,289],[157,282],[163,278],[172,276],[213,276],[218,272],[286,271],[291,275],[398,275],[410,277],[423,282],[428,288],[429,340],[426,350],[420,354],[165,354],[158,350],[155,345]],0x655248,'grain',[48,7],OCC_CAST);
  // The domed crown is narrow in side elevation; its rolled form and panels face the sky.
  p.tube(169,277,239,13,0xa08e79,false,false);
  p.face([[164,278],[173,275],[211,275],[217,271],[285,271],[290,275],[398,275],[411,277],[422,281],[420,284],[410,281],[395,280],[175,280],[162,285]],0x887460,.08,-.75,0,'grain');
  p.shape([[158,288],[164,282],[177,281],[174,286],[172,348],[163,351],[158,344]],0x756354,'grain',[13,31]);
  p.slab(173,289,249,55,0x897a6a,'grain',[41,9]);
  for(const [u,w,h] of [[177,6,8],[184,3,4],[192,5,13],[210,3,7],[294,5,8],[308,3,4],[335,4,5],[380,6,6],[411,4,10]]){
    p.poly([[u,289],[u+w,289],[u+w,292],[u+2,293],[u+1,289+h],[u,289+h+1]],0x63473d);
  }
  p.rect(175,289,244,1,0x615045);p.rect(174,291,8,1,0x715c4c);
  p.slab(173,329,252,23,0x663a33,'grain',[24,6]);
  p.rect(215,334,81,17,0x543930);
  p.rect(174,330,249,2,0x8a6b55);p.rect(176,334,246,1,0x623d33);
  p.flake(174,330,250,22,[0x69433a,0x573a33,0x4c352e,0x715a4b],42,.53,true);
  p.flake(174,290,247,40,[0x715648,0x695246,0x604438,0x625044],98,.727);
  p.flake(177,278,229,11,[0x8d7359,0x79614b,0x6b5443],162,.706);
  p.slab(176,351,242,3,0x624b38);p.rect(173,295,249,1,0x857057);
  // Separate panel joins and pin rows wrap the end caps.
  for(const [u,top,lean] of [[181,277,2],[208,277,3],[250,276,-1],[298,278,1],[337,277,2],[377,277,2],[412,280,3]]){
    p.line(u,top,u+lean,289,0x79624b);p.rect(u+lean,289,1,5,0x79634c);
    p.rect(u,335,1,15,0x775a44);p.rect(u+1,336,1,13,0xa27f5d);
    for(let v=338;v<350;v+=5)p.rect(u+3,v,1,1,0x685341);
  }
  // Roof fans, intake slots, feed-throughs and cable on porcelain stand-offs.
  p.poly([[216,274],[219,268],[237,266],[283,267],[290,274]],0x8a7c63);
  p.rect(221,269,64,2,0xa69678);p.grill(230,270,15,4,0x766c58);
  p.grill(255,270,19,4,0x786e59);p.rect(282,270,3,3,0x8c7c61);
  p.tube(310,272,32,4,0x85745c,false,false);p.oval(314,271,3,3,0x615340);
  p.rect(356,269,2,7,0x5c4b38);p.rect(399,268,2,8,0x63513b);
  p.slab(348,257,61,14,0x574431);p.rect(350,258,57,11,0x9c7648);p.rect(351,259,55,9,0x654a2e);
  enamelSign(p);
  // Open service hatch, separate reveals and live light on its rear wall.
  p.slab(214,294,81,39,0x6c5843);p.rect(216,297,77,34,0x594735);
  p.slab(218,299,73,31,0xb5824d,'none');
  // A pale sheet behind the bench catches the task lamp. The copper-coloured
  // side return under the hanging tools receives much less bounce.
  for(let y=300;y<330;y++)for(let x=220;x<289;x++){
    const cone=Math.exp(-(((x-248)/22)**2+((y-305)/26)**2));
    const patina=.045*Math.sin(x*.18+y*.07);
    p.p.put(x,y,mix(0x976c40,0xd6a968,Math.max(0,Math.min(1,cone+patina))));
  }
  p.rect(217,299,2,31,0x826044);p.rect(289,299,2,31,0x786047);
  p.rect(218,298,73,2,0x7a654c);
  p.slab(213,332,81,3,0x7b6148);tools(p);
  p.face([[218,292],[289,292],[293,297],[216,297]],0x6f6357,.06,-.28);
  drawSection(p,sections.hatchAwning);
  p.rect(216,297,77,1,0x66523e);p.rect(218,298,72,1,0x554434);
  // Two deep end windows and the inset sliding door.
  p.slab(159,289,14,60,0x53463a);
  p.rect(160,290,10,54,0x34322c);p.rect(162,291,5,48,0x4c4b40);p.rect(168,288,2,60,0x806952);
  paintedPart(p,contours.endGasket);paintedPart(p,contours.sidePanels);
  // Stamped metal surrounds have a rolled lip and a short vertical reveal at each corner.
  const sash=(x,y,w,h,frame,glass)=>{
    const rim=[[x+2,y],[x+w-3,y],[x+w,y+3],[x+w,y+h-3],[x+w-2,y+h],[x+2,y+h],[x,y+h-2],[x,y+3]];
    p.shape(rim,frame,'none');
    p.poly([[x+3,y+2],[x+w-3,y+2],[x+w-2,y+4],[x+w-2,y+h-3],[x+w-4,y+h-2],[x+2,y+h-2],[x+1,y+h-4],[x+1,y+4]],glass);
    p.rect(x+3,y,w-6,1,0xa39279);p.rect(x+w-1,y+4,1,h-8,0xafa187);
    p.rect(x+3,y+h-1,w-6,1,0x9c8b71);
  };
  sash(194,299,13,26,0x8b7965,0x3e3831);p.rect(196,304,9,4,0x524d40);
  p.rect(196,308,9,1,0x897759);p.rect(196,321,9,1,0x695e4d);
  sash(301,300,35,23,0x8e806b,0x625548);paintedPart(p,contours.glass);
  p.rect(303,310,31,1,0xb5a285);p.rect(308,312,1,4,0x867b68);p.rect(319,313,4,1,0x8e826d);
  p.rect(304,305,7,3,0x827463);p.rect(313,304,4,4,0x72685b);
  p.poly([[319,306],[322,304],[324,304],[324,307],[320,309],[318,309]],0x675b4e);
  sash(383,300,35,23,0x978971,0x665b4c);paintedPart(p,contours.rearGlass);
  p.rect(385,309,31,1,0xa29175);p.rect(345,297,25,50,0x433c36);
  paintedPart(p,contours.doorPocket);
  p.poly([[344,301],[344,298],[347,296],[368,296],[372,299],[371,301],[368,298],[347,298]],0x887965);
  p.rect(371,301,1,42,0x8e7b64);p.rect(350,313,1,5,0x59584d);p.rect(362,318,2,1,0x54554c);
  p.rect(374,313,2,4,0xa18d76);p.rect(375,314,1,2,0x584a3c);
  p.slab(344,347,28,3,0x89765b);p.rect(343,351,30,1,0x948471);
  p.wire(364,277,388,276,16,0x3d352e,1);p.wire(365,287,385,288,5,0x45382d);
  p.rect(204,333,9,19,0x76675a);p.rect(205,334,8,2,0xa39074);p.rect(207,340,7,2,0x524a40);
  // Old paint remains around the service stamp. Bare patches collect at panel edges and running boards.
  p.shape([[305,333],[309,331],[320,332],[332,334],[335,336],[334,343],[332,346],[314,344],[304,341]],0x918878,'grain',[11,3]);
  p.bolts(306,334,24,7,0xa59a85);p.flake(305,332,29,13,[0x897761,0x78634f],71,.57,true);
  for(const x of [176,193,299,336,381,418]){
    p.poly([[x,288],[x+4,288],[x+4,292],[x+2,293],[x+1,298],[x,295]],0x65463a);
    p.rect(x,345,2,4,0x694637);
  }
  for(const x of [192,215,360,383]){
    p.rect(x-8,355,19,2,0x39302a);p.rect(x-6,358,15,2,0x372d28);
    p.rect(x-3,359,9,2,0x544537);p.rect(x-4,362,11,1,0x66503c);
  }
  // Footplates, worn stencils, bar stools bolted to the running board.
  p.rect(186,337,10,3,0xa18b6b);p.rect(189,341,7,1,0x725d47);
  for(const xx of [229,253,279]){p.tube(xx,339,2,12,0x716353,true,false);p.rect(xx-4,338,10,2,0x554b3c);p.rect(xx-3,337,8,1,0xa08a67);p.rect(xx-3,351,8,1,0x655540);}
  p.tube(204,335,3,17,0x6a5945);p.bolts(175,348,245,16,0xac8764);
  // Rolled rear quarter: the glazed upper panel gives way to warm oxide behind the worker.
  p.face([[383,325],[418,325],[426,321],[426,341],[423,350],[382,350]],0x8c6251,.08,.10);
  p.poly([[383,326],[395,325],[399,326],[414,324],[419,323],[423,322],[423,326],[415,329],[398,329],[394,328],[384,329]],0x9e8266);
  p.flake(384,326,40,22,[0x835e4e,0x966b52,0x826652],147,.59);
  p.rect(382,349,38,2,0x60483b);
  enamelWear(p);
  p.poly([[426,290],[428,290],[428,344],[425,350],[423,350],[426,341]],0x665141);
  p.rect(152,352,276,1,0x40352d);
  p.rect(152,353,275,2,0x7c6450);
  for(const [x,w] of [[157,12],[182,21],[219,13],[241,39],[285,21],[348,26],[389,25]])p.rect(x,353,w,1,0x998064);
}
export function mechanic(b,t){
  const lean=Math.sin(t*1.2)>.72?1:0,reach=Math.round(Math.sin(t*1.7));
  b.style({z:.365,emis:0,occ:0});
  for(const [x,y,w,c] of coatRuns)b.rect(x+(y<322?lean:0),y,w,1,c);
  for(const [x,y,w,c] of gloveRuns)b.rect(x+reach,y,w,1,c);
  b.rect(253+lean,314,1,3,0x393732);b.rect(254+lean,314,3,2,0x796b55);
  b.rect(254+lean,317,3,1,0x5c6458);b.rect(256+lean,318,1,1,0x817d63);
  b.style({emis:53});b.rect(254+lean,316,3,1,0x83a49f);b.style({emis:0});
}
export function contactBox(b,s){
  b.style({z:.39,emis:0,occ:0});
  b.rect(773,220,13,5,0x493e32);b.rect(772,220,15,1,0x856c4d);
  if(s.order<2){
    b.rect(776,217,7,3,0x79583b);b.rect(777,216,2,2,0xc19052);b.rect(780,216,2,2,0xb4824f);
    if(s.order===1){b.style({emis:68});b.rect(778,216,1,1,0xdfb87d);b.style({emis:0});}
  }
  if(s.order===3){
    const h=Math.floor(s.t*3)%4;
    b.rect(236,319+h,3,5-h,0x5f4b37);b.rect(235,324,5,1,0x9c8058);
  }
}
