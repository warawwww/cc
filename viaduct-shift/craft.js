import {PixelBuf,OCC_CAST,OCC_COVER} from './engine/gfx/pixelbuf.js';
import {paintSurface} from './engine/paint/form-surface.js';
import {shapeRect,shapePoly} from './engine/paint/form-shape.js';
import {formBevel,formRound,formPlane,formRelief,formRidged} from './engine/paint/form-frame.js';
import {patternOf} from './engine/paint/form-material.js';
import {makeRng,valueNoise,hash2} from './engine/core/rng.js';
import {stampText,FONT_TINY} from './engine/ui/font.js';

export const W=960,H=540, rng=makeRng(5971);
export const mix=(a,b,t)=>[16,8,0].reduce((n,i)=>n+(Math.round(((a>>i)&255)*(1-t)+((b>>i)&255)*t)<<i),0);
const darker=c=>mix(c,0x17161a,.36), lighter=c=>mix(c,0xd0ae79,.28);
export class Plate {
  constructor(id,z,parallax){
    this.id=id;this.z=z;this.parallax=parallax;
    this.p=new PixelBuf(W,H);this.p.view=[W,H];this.p.brush({z,ztest:false});this.seed=127;
  }
  rect(x,y,w,h,c){this.p.rect(x,y,w,h,c);}
  poly(points,c){this.p.poly(points,c);}
  line(x,y,ex,ey,c,w=1){this.p.line(x,y,ex,ey,c,w);}
  oval(x,y,rx,ry,c){this.p.ellipse(x,y,rx,ry,c);}
  text(str,x,y,c,tiny=false,emis=0){this.p.brush({emis});stampText(this.p,str,x,y,{color:c,...(tiny?{font:FONT_TINY}:{})});this.p.brush({emis:0});}
  glow(x,y,w,h,c,e=95){this.p.brush({emis:e});this.rect(x,y,w,h,c);this.p.brush({emis:0});}
  // The base coat is a material ramp. The bevel, rolled cross-section or inclined face
  // writes an actual normal and local depth into PixelCore's G-buffer.
  coat(shape,form,c,pattern='none',cell=[22,7],occ=0,wear=.13){
    const gain=((c>>16)&255)<90?.40:.78;
    const seed=this.seed++,ramp=[mix(c,0x1d1a18,.43),mix(c,0x241d19,.26),mix(c,0x302b23,.12),c,mix(c,0xb89a76,.10*gain),mix(c,0xc2a27e,.19*gain),mix(c,0xc8ab82,.28*gain)];
    paintSurface(this.p,shape,form,{ramp,body:3,pattern:patternOf(pattern,{cell,seed,relief:1,amount:.25}),wear,vary:.23,occ,seed},{z:this.z,ztest:false});
  }
  slab(x,y,w,h,c,pat='none',cell=[22,7],occ=0){
    if(w<=0||h<=0)return;
    const shape=shapeRect(x,y,w,h);this.coat(shape,formBevel(shape,{width:Math.min(2,Math.max(1,h>>4))}),c,pat,cell,occ);
  }
  shape(points,c,pat='none',cell=[23,7],occ=0){
    const shape=shapePoly(points.flat());this.coat(shape,formBevel(shape,{width:2}),c,pat,cell,occ);
  }
  stone(points,c,cell=[23,7],occ=0){
    const shape=shapePoly(points.flat());
    this.coat(shape,formRelief({shape,round:5,bulge:2.4,bumps:[[.041,4.4],[.10,1.8]],seed:this.seed}),c,'courses',cell,occ,.09);
  }
  cladding(x,y,w,h,c){
    const shape=shapeRect(x,y,w,h);
    this.coat(shape,formRelief({shape,round:3,bulge:1,bumps:[[.03,5],[.072,2]],seed:this.seed}),c,'grain',[62,11],0,.1);
  }
  face(points,c,nx,ny,occ=0,pat='none'){
    const shape=shapePoly(points.flat());this.coat(shape,formPlane({axes:[1,0,0,1],normal:[nx,ny]}),c,pat,[19,5],occ);
  }
  tube(x,y,w,h,c,vertical=true,collars=true) {
    const shape=shapeRect(x,y,w,h);
    this.coat(shape,formRound({of:vertical?'cylinder':'cylinderX',box:[x,y,w,h],bands:5}),c,'none',[10,7]);
    if(!collars)return;
    const len=vertical?h:w;
    for(let k=7;k<len-1;k+=24+(Math.round(x+y)%8)){
      const cx=x+(vertical?0:k),cy=y+(vertical?k:0);
      this.rect(cx-(vertical?1:0),cy-(vertical?0:1),vertical?w+2:3,vertical?3:h+2,darker(c));
      this.rect(cx,cy,vertical?w:1,vertical?1:h,lighter(c));
    }
  }
  rail(x,y,w,h=12,c=0x594738,spacing=19){
    this.rect(x,y-h,w,1,lighter(c));this.rect(x,y-h+1,w,1,c);
    this.rect(x,y-h*.44,w,1,darker(c));
    for(let i=2;i<w;i+=spacing){this.rect(x+i,y-h,1,h,c);this.rect(x+i-1,y-2,3,2,darker(c));}
  }
  wire(x,y,ex,ey,sag,c=0x3a3028,width=1){
    let lastX=x,lastY=y;
    const count=Math.max(3,Math.ceil(Math.hypot(ex-x,ey-y)/4));
    for(let i=1;i<=count;i++){const t=i/count,xx=Math.round(x+(ex-x)*t),yy=Math.round(y+(ey-y)*t+4*t*(1-t)*sag);this.line(lastX,lastY,xx,yy,c,width);lastX=xx;lastY=yy;}
  }
  bolts(x,y,w,space=12,c=0x826e54){for(let i=2;i<w-1;i+=space){this.rect(x+i,y,2,2,darker(c));this.rect(x+i,y,1,1,c);}}
  grill(x,y,w,h,c,vertical=false){
    this.rect(x-1,y-1,w+2,h+2,lighter(c));this.rect(x,y,w,h,darker(darker(c)));
    for(let k=2;k<(vertical?w:h)-1;k+=3)this.rect(x+(vertical?k:1),y+(vertical?1:k),vertical?1:w-2,vertical?h-2:1,c);
  }
  window(x,y,w,h,c,lit=false,shutters=false) {
    const recess=mix(c,0x131719,.53),glaze=lit?mix(c,0xffc577,.55):mix(c,0x282d2c,.42);
    this.slab(x-2,y-2,w+4,h+4,darker(c));this.rect(x,y,w,h,recess);
    this.rect(x+1,y+1,w-2,h-3,glaze);
    this.poly([[x+1,y+1],[x+w*.7,y+1],[x+w*.35,y+h*.43],[x+1,y+h*.43]],mix(glaze,0xa19579,.16));
    if(w>19)this.rect(x+w*.53,y,2,h,c);
    this.rect(x,y+h*.45,w,1,c);
    if(shutters){for(let i=1;i<h*.68;i+=3)this.rect(x,y+i,w,2,i%2?c:darker(c));}
    this.rect(x-2,y+h,w+4,2,lighter(c));this.rect(x-1,y+h+2,w+3,1,darker(c));
  }
  hatch(x,y,w,h,c,code=''){
    this.slab(x-2,y-3,w+4,h+4,darker(c));this.slab(x,y,w,h,c,'none');
    this.slab(x+2,y+4,w-4,h*.43,mix(c,0x272a29,.20));
    this.grill(x+3,y+h-10,w-6,6,darker(c));this.rect(x+w-4,y+h*.52,2,2,lighter(lighter(c)));
    if(code)this.text(code,x+3,y+h*.36,lighter(c),true);
  }
  canopy(x,y,w,d,c){
    const pts=[[x+4,y],[x+w-3,y],[x+w+3,y+d],[x-2,y+d]];
    const metal=shapePoly(pts.flat()),base=formPlane({axes:[1,-.46,0,1],normal:[.08,-.72]});
    this.coat(metal,formRidged(base,{along:'v',period:4,tilt:.62,depth:1,profile:'vee'}),c,'grain',[24,3],OCC_COVER);
    for(let u=4;u<w-2;u+=8)this.line(x+u,y+2,x+u-2,y+d-1,mix(c,darker(c),.48));
    this.rect(x-2,y+d,w+6,2,darker(c));this.line(x+2,y+d+3,x+9,y+d+7,darker(c));this.line(x+w-3,y+d+2,x+w-9,y+d+7,darker(c));
  }
  truss(x,y,w,h,span,c){
    this.rect(x,y,w,2,c);this.rect(x,y+h,w,2,c);
    for(let i=0;i<w-1;i+=span){const end=Math.min(w,i+span),mid=(end+i)/2;
      this.line(x+i,y+1,x+mid,y+h,c,2);this.line(x+mid,y+h,x+end,y+1,c,2);
      this.rect(x+i+1,y,3,2,lighter(c));}
  }
  ladder(x,top,bottom,c=0x6d5c48){
    for(const sx of [x-5,x+5]){this.rect(sx-1,top-2,3,bottom-top+3,darker(c));this.rect(sx,top-2,1,bottom-top+3,c);}
    for(let y=top+2;y<bottom;y+=5){this.rect(x-4,y,9,2,darker(c));this.rect(x-4,y,9,1,lighter(c));}
  }
  // Coating loss follows a chipped boundary and isolated flaked patches, respecting the surface silhouette.
  flake(x,y,w,h,colors,seed,coverage=.62,edge=false){
    for(let v=0;v<h;v++)for(let u=0;u<w;u++){
      const a=valueNoise((u+x)*.085,(v+y)*.16,seed)*.52+valueNoise((u+x)*.225,(v+y)*.32,seed+1)*.25+valueNoise((u+x)*.033,(v+y)*.055,seed+2)*.23;
      const n=a+(edge?Math.max(0,(v/h-.62)*.30):0);
      if(n>coverage && this.p.has(x+u,y+v))this.p.tint(x+u,y+v,colors[Math.min(colors.length-1,Math.floor((n-coverage)*18))]);
    }
  }
  lamp(x,y,c=0xffcd80){this.rect(x-2,y-3,5,7,0x514638);this.glow(x-1,y-2,3,4,c,105);this.rect(x-2,y+3,5,1,0x312e29);}
  done(){return this.p.toLayer(this.id,this.z,[this.parallax,this.parallax]);}
}
export {OCC_CAST,OCC_COVER,valueNoise,hash2,darker,lighter};
