import {W,H,rng,mix,valueNoise,darker,lighter} from './craft.js';

export function atmosphere(a){
  // Sunlit dust is brightest through the open middle of the canyon. Across
  // the lower decks the light path ends at distant roofs, below the sun.
  for(let y=0;y<H;y++) {
    const t=y/H;
    const base=mix(0xd6b078,0xb2976f,t*.88);
    for(let x=0;x<W;x+=4){
      const light=Math.exp(-(((x-661)/295)**2+((y-183)/102)**2));
      a.rect(x,y,4,1,mix(base,0xf4d29d,.31*light));
    }
  }
}
function skylineTower(p,x,y,w,h,c){
  const side=Math.round(w*.18),cap=Math.max(3,w*.12);
  p.p.brush({nx:-.14,ny:.025});
  p.poly([[x,y+8],[x+4,y+8],[x+4,y+3],[x+w*.25,y+3],[x+w*.25,y],[x+w*.73,y],[x+w*.73,y+4],[x+w-3,y+4],[x+w-3,y+8],[x+w,y+8],[x+w,y+h],[x,y+h]],c);
  p.p.brush({nx:.49,ny:.025});
  p.rect(x+w-side,y+11,side,h-11,mix(c,0x947e64,.24));
  p.p.brush({nx:.12,ny:-.52});
  p.rect(x+cap,y-3,w*.5,4,c);
  p.p.brush({nx:-.14,ny:.025});
  if(w>36){p.rect(x+w*.42,y-9,2,8,c);p.rect(x+w*.71,y-5,1,5,c);}
  for(let j=16;j<h-2;j+=rng.int(11,21)){
    if(rng.chance(.75))p.rect(x+2,y+j,w-3,2,mix(c,0xbfa47c,.24));
    for(let k=4;k<w-4;k+=rng.int(6,11))if(rng.chance(.41))p.rect(x+k,y+j+4,3,rng.int(3,7),mix(c,0x8d7864,.16));
  }
}
function crane(p,x,y,span,h,c){
  p.rect(x,y,3,h,c);p.rect(x+6,y+5,1,h-5,c);
  for(let i=7;i<h;i+=8)p.line(x+1,y+i,x+5,y+i-5,c);
  p.truss(x-span*.62,y,span,3,8,c);
  p.line(x+2,y-8,x-span*.62,y,c);p.line(x+2,y-8,x+span*.35,y,c);p.line(x+2,y-8,x+2,y,c);
  p.rect(x-span*.43,y+3,1,21,c);
}
export function cityMist(p){
  for(const [x,y,w,h,c] of [[103,72,57,390,0xb7a07b],[238,24,39,360,0xb29a76],[325,79,46,333,0xb59d78],[560,42,60,311,0xbba27b],[651,250,37,271,0xb79c76],[711,139,77,365,0xc0a780],[359,298,56,231,0xac9374],[260,350,46,181,0xb79a75],[614,408,42,132,0xb69b72],[764,208,57,305,0xb39a75]])skylineTower(p,x,y,w,h,c);
  for(const [x,y,w,h] of [[234,217,36,202],[300,238,30,178],[331,304,20,179],[582,320,34,218],[683,257,43,274],[706,193,37,249],[250,399,18,139]])skylineTower(p,x,y,w,h,rng.pick([0xa38d70,0xac9574,0xb39a78]));
  // The cranes stand in front of two distant head houses. The narrow
  // passage between the towers stays sunlit all the way down to the arch.
  p.p.brush({nx:-.20,ny:.02});
  p.poly([[591,125],[599,128],[599,132],[611,135],[611,142],[617,147],[617,153],[622,154],[622,164],[626,167],[626,285],[594,290]],0xc6ad87);
  p.poly([[647,340],[647,248],[652,241],[652,203],[658,196],[661,193],[661,155],[664,153],[664,147],[668,147],[668,136],[673,136],[673,140],[687,140],[687,141],[699,141],[705,145],[705,161],[710,164],[710,335]],0xc5ad88);
  p.poly([[647,328],[647,263],[652,258],[653,255],[657,255],[658,251],[667,251],[669,248],[676,248],[681,244],[688,244],[693,237],[701,237],[701,331]],0xb29a75);
  p.p.brush({nx:.24,ny:-.17});
  crane(p,695,167,94,124,0xa38b68);crane(p,661,397,61,96,0xa58e6d);crane(p,316,301,74,115,0xab9271);
  p.poly([[689,147],[691,147],[693,153],[696,155],[696,192],[693,201],[689,201],[688,188]],0xb9a17c);
  p.poly([[635,169],[639,166],[688,153],[699,165],[698,167],[687,156],[644,166]],0xb6a07c);
  p.rect(638,170,1,30,0xb19a75);p.rect(640,197,2,6,0xb19a75);
  for(const [x,y,w] of [[217,183,130],[606,286,103],[220,388,130],[625,414,112],[175,439,111]]){p.truss(x,y,w,6,11,0xa58b69);p.rect(x+w*.72,y+6,2,90,0xaf9876);}
  for(const [x,y,ex,ey,sag] of [[245,188,323,216,11],[630,314,697,289,8],[259,376,337,390,6]])p.wire(x,y,ex,ey,sag,0xaa9170);
  // Rooflines seen through the central light wells. Fewer openings survive at this depth.
  for(const [x,y,h,c] of [[612,280,116,0xb49b75],[673,169,32,0xb9a17b],[295,284,69,0xab9371],[581,237,47,0xb49c78],[273,415,24,0xa38d6a]]){
    p.poly([[x,y+11],[x+3,y+11],[x+7,y+5],[x+15,y],[x+22,y+6],[x+25,y+6],[x+25,y+h],[x,y+h]],c);
    p.rect(x+4,y+12,1,h-13,mix(c,0x8f7b60,.18));p.rect(x+20,y+14,5,h-16,mix(c,0x8f7b60,.19));
  }
  // The lower light wells look into a wall of distant buildings. The open sky is only above their roofs.
  p.p.brush({nx:-.17,ny:.015});
  p.poly([[536,341],[555,325],[580,324],[593,310],[609,309],[617,315],[638,313],[654,320],[678,316],[699,303],[723,305],[749,324],[756,329],[781,329],[781,540],[536,540]],0xa08661);
  p.poly([[635,318],[648,298],[653,295],[654,274],[662,265],[674,264],[680,260],[690,264],[696,276],[708,285],[709,351],[635,351]],0xa88d67);
  p.poly([[194,428],[229,416],[254,414],[261,405],[283,404],[291,394],[304,392],[308,399],[322,398],[337,404],[369,392],[410,405],[419,478],[194,482]],0xa18761);
  p.poly([[281,449],[281,429],[285,427],[285,417],[295,411],[313,412],[314,417],[300,417],[298,423],[289,430],[289,449]],0x927b59);
  p.p.brush({nx:.24,ny:-.17});
  crane(p,661,398,52,34,0x947d59);crane(p,660,450,55,90,0xa88b63);
  p.p.brush({nx:0,ny:0});
}
export function railway(p){
  const concrete=0x907652,shadow=0x806a4e,cap=0x9a8160;
  for(const x of [46,183,322,455,588,725,862]){
    p.face([[x-34,119],[x+33,119],[x+29,123],[x+21,126],[x+9,140],[x+8,152],[x-9,152],[x-10,139],[x-21,126],[x-31,123]],concrete,.18,-.22);
    p.slab(x-9,129,18,266,concrete,'none');
    p.rect(x+6,135,2,260,shadow);p.rect(x-8,137,1,248,0x806e52);
    p.rect(x-5,140,10,2,0x9f8769);
    for(let y=194;y<392;y+=57)p.rect(x-8,y,15,1,0xa08869);
  }
  p.rect(0,97,W,23,concrete);p.rect(0,98,W,3,0x97805f);p.rect(0,102,W,2,0x907653);p.rect(0,114,W,2,0x847052);p.rect(0,116,W,4,shadow);
  for(let u=0;u<W;u+=18){
    p.rect(u,120,2,7,0x998264);p.line(u+2,126,u+16,120,0xa78c68,1);
    if((u/18)%3===1)p.line(u+2,120,u+15,126,0xa18a69);
  }
  p.rect(0,126,W,2,0xa78c69);
  for(const x of [46,183,322,455,588,725,862]){
    p.poly([[x-33,119],[x-20,119],[x-7,128],[x-7,138],[x-11,134],[x-11,130],[x-23,123]],0x957e5a);
    p.poly([[x+33,119],[x+21,119],[x+7,128],[x+7,138],[x+11,132],[x+23,123]],0x917957);
    p.rect(x-6,129,12,13,0x947b59);p.rect(x-6,142,12,1,0x887053);
  }
  for(let x=7;x<W;x+=65){
    p.rect(x,104,1,10,0xa18a6a);
  }
  p.rect(0,94,W,2,0x8e795c);
  for(let x=2;x<W;x+=13)p.rect(x,95,6,2,0xb49b77);
}
function balcony(p,x,y,w,c){
  p.rect(x-2,y,w+4,4,darker(c));p.rect(x,y-1,w,1,lighter(c));p.rail(x,y,w,9,c,5);
  p.line(x+3,y+4,x+9,y+10,darker(c),2);p.line(x+w-3,y+4,x+w-9,y+10,darker(c),2);
}
function block(p,x,y,w,h,c,kind) {
  const side=Math.max(5,Math.floor(w*.13));
  p.slab(x,y,w,h,c,'grain',[54,12]);
  p.face([[x+w-side,y],[x+w,y-3],[x+w,y+h],[x+w-side,y+h]],darker(c),-.56,.03);
  const step=kind==='tall'?53:47;
  for(let v=y+10;v<y+h-17;v+=step) {
    const bay=kind==='tall'?25:30;
    for(let u=x+5;u<x+w-side-8;u+=bay){
      const ww=Math.min(w-side-(u-x)-3,rng.int(9,17)),hh=rng.int(13,23);
      if((u+v)%3===0)p.window(u,v,ww,hh,c,false,true);
      else {p.rect(u,v,ww,hh,mix(c,0x443c32,.15));p.rect(u,v+2,ww,1,mix(c,0x443c32,.2));}
    }
    p.rect(x-2,v+step-9,w+3,2,darker(c));p.rect(x,v+step-10,w-1,1,lighter(c));
  }
  if(w>55)p.tube(x+w-side-5,y+5,3,h-4,mix(c,0x29251e,.18));
  p.rect(x-3,y-2,w+5,3,darker(c));p.rect(x-1,y-3,w+2,1,lighter(c));
}
function eastTower(p){
  // Three-window bays turn the corner above the collecting hut. Their heads,
  // sills and the storey bands follow the same receding edge.
  p.p.brush({nx:-.23,ny:.03});
  p.poly([[803,45],[912,28],[917,228],[803,228]],0x6d5943);
  p.face([[802,48],[816,42],[816,221],[802,230]],0x715c47,.24,-.07);
  for(const [y,rise] of [[71,13],[138,12]]){
    p.poly([[815,y+53],[866,y+53-rise],[866,y+59-rise],[815,y+59]],0x65533e);
    p.line(815,y+60,866,y+60-rise,0x78624a);
    for(const [dx,w] of [[4,7],[20,9],[33,9]]){
      const x=815+dx,sy=y+Math.round((49-dx)*rise/51);
      const h=y===71?28:22;
      p.poly([[x-1,sy],[x+w,sy-3],[x+w,sy+h],[x-1,sy+h+3]],0x7d674e);
      p.poly([[x,sy],[x+w-1,sy-2],[x+w-1,sy+h-2],[x,sy+h]],0x64523f);
      p.line(x+1,sy+3,x+w-2,sy+1,0x60503c);
      p.line(x-1,sy+h+3,x+w+1,sy+h,0x816950);
      if(dx>15)p.line(x+1,sy+h-6,x+w-2,sy+h-8,0x705d46);
    }
  }
  p.p.brush({nx:.38,ny:.03});
  p.poly([[866,45],[905,59],[905,221],[866,214]],0x65533e);
  p.poly([[874,72],[893,76],[893,196],[874,198]],0x6b5841);
  for(const y of [124,139,188]){
    p.line(868,y,902,y+3,0x786249);
    p.line(868,y+2,902,y+5,0x60503d);
  }
  p.tube(896,87,3,110,0x62513e,true,false);
  p.wire(866,76,891,99,14,0x443a2f);p.wire(883,113,907,129,14,0x4b4032);
  p.wire(837,177,907,159,7,0x4a3c2d);
  p.p.brush({nx:0,ny:0});
}
export function outerBlocks(p){
  // Only the two narrow light wells expose these blocks; foreground houses occlude their edges.
  block(p,208,51,60,215,0x695a46,'tall');
  block(p,239,68,37,127,0x8c795e,'short');
  p.slab(351,63,101,194,0x534738,'grain',[48,14]);p.rect(349,127,102,5,0x42392f);p.rect(351,130,98,1,0x685641);p.window(405,95,11,19,0x514739,false,true);p.hatch(396,190,19,43,0x504535);p.grill(367,198,11,18,0x5e503e); balcony(p,331,109,22,0x685a47);p.ladder(341,123,267,0x776751);
  p.window(368,95,12,20,0x73604b,true,true);
  p.slab(802,48,81,231,0x685641,'grain',[52,19]);p.face([[803,48],[819,40],[819,261],[803,276]],0x725e47,.42,-.14);p.tube(867,60,4,206,0x645340);p.wire(814,54,864,77,24,0x554938);block(p,876,90,46,224,0x78654f,'short');
  eastTower(p);
  // West tower has a blind street-facing wall, a narrow stack of openings
  // and a service ledge projecting into the bright well.
  p.poly([[241,68],[249,65],[275,66],[278,73],[279,77],[275,81],[275,151],[278,154],[278,157],[274,159],[274,202],[240,202]],0x78644a);
  p.poly([[240,72],[247,72],[247,201],[240,201]],0x695744);
  for(const y of [83,102,120,139]){
    p.rect(255,y,8,15,0x6f5c44);p.rect(255,y+1,8,1,0x735f45);
  }
  p.rect(274,90,1,61,0x8c7757);p.rect(276,89,2,3,0x8e7758);
  p.face([[238,187],[272,194],[272,215],[285,221],[285,278],[235,278]],0x786853,-.23,.05);
  p.rect(240,236,44,2,0x70604b);p.rail(240,259,36,8,0x867659,4);
  p.window(252,244,12,9,0x776954,false,true);
  p.ladder(341,246,274,0x766954);p.rail(332,251,18,9,0x715f49,5);
  p.slab(329,251,23,2,0x6c5943);
  p.wire(610,303,706,278,11,0x8b7556);p.wire(229,193,352,214,7,0x7d6b54);
}
export function train(b,seconds,shiftX,shiftY){
  // At t=0 the nose is directly above the right edge of the lift hood, as in the reference.
  const travelled=seconds*11.5;
  for(let nose=540-travelled+Math.floor(travelled/990)*990;nose<965;nose+=990)drawCars(b,Math.round(nose),shiftX,shiftY);
}
function drawCars(batch,x,shiftX,shiftY){
  const b={
    rect:(u,v,w,h,c)=>batch.rect(u+shiftX,v+shiftY,w,h,c),
    poly:(points,c)=>batch.poly(points.map(([u,v])=>[u+shiftX,v+shiftY]),c)
  };
  batch.style({z:.79,emis:0,occ:0});
  for(let i=0;i<4;i++){
    const u=x+i*93;
    if(u>961||u< -96)continue;
    const front=i===0;
    const frame=front?[[0,88],[1,82],[5,73],[7,71],[14,70],[86,70],[91,71],[93,74],[93,89],[90,93],[4,93],[1,91]]
      :[[1,74],[4,71],[10,70],[86,70],[91,71],[93,74],[93,89],[90,93],[4,93],[1,90]];
    b.poly(frame.map(([dx,y])=>[u+dx,y]),0x8c7659);
    b.rect(u+19,68,22,2,0x97825d);b.rect(u+58,68,28,2,0x9c8562);
    b.rect(u+8,71,80,1,0x9e8965);b.rect(u+6,73,84,1,0x8a7557);
    b.rect(u+3,85,88,1,0x967559);b.rect(u+2,87,90,2,0x86634f);
    b.rect(u+4,90,86,2,0x967959);b.rect(u+3,92,87,2,0x7c674e);
    if(front){
      b.poly([[u+5,75],[u+12,74],[u+11,79],[u+7,81],[u+2,82]],0xbfa580);
      b.poly([[u+2,83],[u+11,80],[u+13,79],[u+13,87],[u+1,88]],0x877255);
    }
    for(const dx of front?[17,67]:[6,54]){
      b.rect(u+dx,74,15,17,0x79664f);
      for(let j=0;j<2;j++){
        b.rect(u+dx+1+j*7,75,6,15,0x917b59);
        b.rect(u+dx+2+j*7,76,4,7,0xc2a376);
        b.rect(u+dx+2+j*7,76,1,7,0xb39872);
      }
    }
    const panes=front?[[36,12],[51,12],[84,6]]:[[0,4],[23,12],[38,12],[73,12],[86,5]];
    for(const [dx,w] of panes){
      b.rect(u+dx,75,w+1,10,0x8e7758);b.rect(u+dx+1,76,w-1,7,0xbea377);
      if(w>7)b.rect(u+dx+1,78,w-1,1,0x9e805c);
    }
    if(i<3){b.rect(u+92,75,3,17,0x7d6a50);b.rect(u+93,76,1,15,0x6d604a);}
    b.rect(u+8,94,10,2,0x8a7456);b.rect(u+70,94,13,2,0x857157);
  }
}
